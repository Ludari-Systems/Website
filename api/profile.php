<?php
// Eigenes Profil
// GET                         -> Account, Minecraft-Link, offener Link-Code, eigene Downloads
// POST {action: "link_code"}  -> neuen Code für /link am Minecraft-Server erzeugen (10 Minuten gültig)
// POST {action: "unlink_mc"}  -> eigenen Minecraft-Account wieder lösen
declare(strict_types=1);
require __DIR__ . '/lib/bootstrap.php';

const LUDARI_LINK_CODE_MINUTES = 10;
// Ohne 0/O und 1/I/L, damit man den Code im Chat nicht verwechselt
const LUDARI_LINK_CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

ludari_session_start();
$me = ludari_require_role(['user', 'team', 'admin']);
$db = ludari_db();
$uid = (int) $me['id'];

function ludari_pending_code(PDO $db, int $uid): ?array
{
    $stmt = $db->prepare(
        'SELECT code, TIMESTAMPDIFF(SECOND, NOW(), expires_at) AS expires_in
         FROM mc_link_codes WHERE user_id = ? AND expires_at > NOW()
         ORDER BY expires_at DESC LIMIT 1'
    );
    $stmt->execute([$uid]);
    $row = $stmt->fetch();
    return $row ? ['code' => $row['code'], 'expires_in' => (int) $row['expires_in']] : null;
}

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'GET') {
    $stmt = $db->prepare(
        'SELECT d.map_name, dl.download_time FROM download_logs dl
         JOIN downloads d ON d.id = dl.map_id
         WHERE dl.user_id = ? AND dl.is_verified = TRUE
         ORDER BY dl.download_time DESC LIMIT 100'
    );
    $stmt->execute([$uid]);
    $downloads = $stmt->fetchAll();

    $mc = null;
    if (!empty($me['minecraft_uuid'])) {
        $mc = [
            'name' => $me['minecraft_name'],
            'uuid' => $me['minecraft_uuid'],
            'linked_at' => $me['minecraft_linked_at'] ?? null,
        ];
    }

    ludari_json([
        'success' => true,
        'csrf' => ludari_csrf_token(),
        'user' => [
            'name' => $me['display_name'] ?: $me['discord_name'],
            'username' => $me['discord_name'],
            'avatar' => ludari_avatar_url($me),
            'role' => $me['role'],
            'created_at' => $me['created_at'] ?? null,
        ],
        'minecraft' => $mc,
        'link_code' => $mc ? null : ludari_pending_code($db, $uid),
        'downloads' => $downloads,
    ]);
}

ludari_require_post_with_csrf();
$in = ludari_json_body();
$action = (string) ($in['action'] ?? '');

switch ($action) {
    case 'link_code':
        if (!empty($me['minecraft_uuid'])) {
            ludari_json(['success' => false, 'message' => 'Du hast schon einen Minecraft-Account verknüpft. Erst lösen, dann neu verknüpfen.'], 409);
        }
        // Alte und abgelaufene Codes weg, damit pro User nur einer gilt
        $db->prepare('DELETE FROM mc_link_codes WHERE user_id = ? OR expires_at <= NOW()')->execute([$uid]);
        $insert = $db->prepare(
            'INSERT INTO mc_link_codes (code, user_id, expires_at)
             VALUES (?, ?, NOW() + INTERVAL ' . LUDARI_LINK_CODE_MINUTES . ' MINUTE)'
        );
        $chars = LUDARI_LINK_CODE_CHARS;
        for ($try = 0; $try < 5; $try++) {
            $code = '';
            for ($i = 0; $i < 6; $i++) {
                $code .= $chars[random_int(0, strlen($chars) - 1)];
            }
            try {
                $insert->execute([$code, $uid]);
                ludari_json(['success' => true, 'link_code' => ludari_pending_code($db, $uid)]);
            } catch (PDOException $e) {
                if ($e->getCode() !== '23000') {
                    throw $e;
                }
                // Code gibt's zufällig schon: nochmal würfeln
            }
        }
        ludari_json(['success' => false, 'message' => 'Konnte keinen Code erzeugen, probier es nochmal.'], 500);

    case 'unlink_mc':
        if (empty($me['minecraft_uuid'])) {
            ludari_json(['success' => true]);
        }
        $db->prepare('UPDATE users SET minecraft_uuid = NULL, minecraft_name = NULL, minecraft_linked_at = NULL WHERE id = ?')
            ->execute([$uid]);
        ludari_audit($uid, 'mc.unlink_self', "user:$uid", ['minecraft_name' => $me['minecraft_name']]);
        ludari_json(['success' => true]);

    default:
        ludari_json(['success' => false, 'message' => 'Unbekannte Aktion.'], 422);
}
