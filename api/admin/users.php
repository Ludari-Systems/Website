<?php
// User-Verwaltung (nur Admin)
// GET            -> Liste aller User mit Download-Zahl
// GET ?id=5      -> Details eines Users inkl. seiner Downloads
// POST {action}  -> set_role | ban | unban | unlink_mc | delete
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
$me = ludari_require_role(['admin']);
$db = ludari_db();

function ludari_users_list(PDO $db): array
{
    return $db->query(
        "SELECT u.id, CAST(u.discord_id AS CHAR) AS discord_id, u.discord_name, u.display_name, u.avatar_hash,
                u.role, u.role_source, u.minecraft_name, u.is_banned, u.created_at, u.last_login_at,
                COUNT(dl.id) AS downloads
         FROM users u
         LEFT JOIN download_logs dl ON dl.user_id = u.id AND dl.is_verified = TRUE
         GROUP BY u.id
         ORDER BY FIELD(u.role, 'admin', 'team', 'user'), u.last_login_at DESC"
    )->fetchAll();
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    $id = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if (!$id) {
        ludari_json(['success' => true, 'me' => (int) $me['id'], 'users' => ludari_users_list($db)]);
    }
    $stmt = $db->prepare(
        'SELECT d.map_name, dl.download_time FROM download_logs dl
         JOIN downloads d ON d.id = dl.map_id
         WHERE dl.user_id = ? AND dl.is_verified = TRUE ORDER BY dl.download_time DESC'
    );
    $stmt->execute([$id]);
    ludari_json(['success' => true, 'downloads' => $stmt->fetchAll()]);
}

ludari_require_post_with_csrf();
$in = ludari_json_body();
$action = (string) ($in['action'] ?? '');
$id = filter_var($in['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
if (!$id) {
    ludari_json(['success' => false, 'message' => 'Ungültiger User.'], 422);
}
$stmt = $db->prepare('SELECT id, discord_name, role FROM users WHERE id = ?');
$stmt->execute([$id]);
$target = $stmt->fetch();
if (!$target) {
    ludari_json(['success' => false, 'message' => 'User nicht gefunden.'], 404);
}
$isSelf = (int) $target['id'] === (int) $me['id'];
$label = "user:$id";

switch ($action) {
    case 'set_role':
        $role = (string) ($in['role'] ?? '');
        if (!in_array($role, ['user', 'team', 'admin'], true)) {
            ludari_json(['success' => false, 'message' => 'Ungültige Rolle.'], 422);
        }
        if ($isSelf && $role !== 'admin') {
            ludari_json(['success' => false, 'message' => 'Du kannst dir die Admin-Rolle nicht selbst nehmen.'], 422);
        }
        // manual = der Discord-Team-Sync überschreibt diese Rolle nicht
        $db->prepare("UPDATE users SET role = ?, role_source = 'manual' WHERE id = ?")->execute([$role, $id]);
        ludari_audit((int) $me['id'], 'user.role', $label, ['name' => $target['discord_name'], 'from' => $target['role'], 'to' => $role]);
        break;

    case 'reset_role_source':
        // Rolle wieder vom Discord-Sync verwalten lassen
        $db->prepare("UPDATE users SET role_source = 'discord' WHERE id = ?")->execute([$id]);
        ludari_audit((int) $me['id'], 'user.role_source', $label, ['name' => $target['discord_name']]);
        break;

    case 'ban':
    case 'unban':
        if ($isSelf) {
            ludari_json(['success' => false, 'message' => 'Du kannst dich nicht selbst sperren.'], 422);
        }
        $db->prepare('UPDATE users SET is_banned = ? WHERE id = ?')->execute([$action === 'ban' ? 1 : 0, $id]);
        ludari_audit((int) $me['id'], 'user.' . $action, $label, ['name' => $target['discord_name']]);
        break;

    case 'unlink_mc':
        $db->prepare('UPDATE users SET minecraft_uuid = NULL, minecraft_name = NULL, minecraft_linked_at = NULL WHERE id = ?')->execute([$id]);
        ludari_audit((int) $me['id'], 'user.unlink_mc', $label, ['name' => $target['discord_name']]);
        break;

    case 'delete':
        if ($isSelf) {
            ludari_json(['success' => false, 'message' => 'Du kannst dich nicht selbst löschen.'], 422);
        }
        // Downloads/Audit bleiben anonym erhalten (ON DELETE SET NULL)
        $db->prepare('DELETE FROM users WHERE id = ?')->execute([$id]);
        ludari_audit((int) $me['id'], 'user.delete', $label, ['name' => $target['discord_name']]);
        break;

    default:
        ludari_json(['success' => false, 'message' => 'Unbekannte Aktion.'], 422);
}

ludari_json(['success' => true, 'me' => (int) $me['id'], 'users' => ludari_users_list($db)]);
