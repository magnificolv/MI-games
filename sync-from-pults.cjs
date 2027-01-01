'use strict';

const fs = require('fs');
const path = require('path');

const SOURCE_ROOT = 'D:\\Projects\\ai-spelu-pults';
const SOURCE_LIB = path.join(SOURCE_ROOT, 'data', 'library.json');
const SOURCE_COVERS = path.join(SOURCE_ROOT, 'data', 'covers');
const SOURCE_ICONS = path.join(SOURCE_ROOT, 'public', 'icons');

const DEST_ROOT = __dirname;
const DEST_DATA = path.join(DEST_ROOT, 'data');
const DEST_COVERS = path.join(DEST_ROOT, 'covers');
const DEST_ICONS = path.join(DEST_ROOT, 'icons');

const STRIP_PARAMS = new Set([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'twclid', 'ad_id', 'fbclid', 'gclid', 'ref',
]);

const CURATED_ICONS = [
  'game.png', 'rocket.png', 'star.png', 'fire.png', 'lightning.png', 'trophy.png',
  'crown.png', 'sword.png', 'shield.png', 'target.png', 'dice.png', 'chess.png',
  'puzzle.png', 'dragon.png', 'ufo.png', 'robot.png', 'ai.png', 'neural.png',
  'agentbot.png', 'agentcube.png', 'diamond.png', 'crystalball.png', 'potion.png',
  'skate.png', 'snowflake.png', 'mountain.png', 'surf.png', 'bike.png', 'mtb.png',
  'racecar.png', 'steering.png', 'helmet.png', 'speed.png', 'basketball.png', 'football.png',
  'helicopter.png', 'ship.png', 'submarine.png', 'train.png', 'castle.png', 'temple.png',
  'wolf.png', 'fox.png', 'owl.png', 'phoenix.png', 'sun.png', 'moon.png',
  'compass.png', 'map.png', 'telescope.png', 'satellite.png', 'server.png', 'wifi.png',
  'cloud.png', 'code.png', 'laptop.png', 'atom.png', 'key.png', 'gemini.png',
  'music.png', 'headphones.png', 'camera.png', 'shop.png', 'ticket.png',
];

function cleanPublicUrl(raw) {
  try {
    const u = new URL(raw);
    for (const key of [...u.searchParams.keys()]) {
      if (STRIP_PARAMS.has(key.toLowerCase())) u.searchParams.delete(key);
    }
    return u.toString();
  } catch {
    return raw;
  }
}

function sync() {
  if (!fs.existsSync(SOURCE_LIB)) {
    throw new Error(`Avota fails nav atrasts: ${SOURCE_LIB}`);
  }

  fs.mkdirSync(DEST_DATA, { recursive: true });
  fs.mkdirSync(DEST_COVERS, { recursive: true });
  fs.mkdirSync(DEST_ICONS, { recursive: true });

  const lib = JSON.parse(fs.readFileSync(SOURCE_LIB, 'utf8'));
  const usedCovers = new Set();
  const usedIcons = new Set(CURATED_ICONS);

  const platforms = (lib.platforms || []).map((p) => {
    const icon = p.icon || 'compass.png';
    usedIcons.add(icon);
    return {
      id: p.id,
      name: p.name,
      url: cleanPublicUrl(p.url),
      description: p.description || '',
      badge: p.badge || 'Platforma',
      icon,
    };
  });

  const games = (lib.games || []).map((g) => {
    const icon = g.icon || 'game.png';
    usedIcons.add(icon);

    let cover = null;
    if (g.cover) {
      const [rawPath, query] = String(g.cover).split('?');
      const filename = path.basename(rawPath);
      const srcCover = path.join(SOURCE_COVERS, filename);
      if (fs.existsSync(srcCover)) {
        fs.copyFileSync(srcCover, path.join(DEST_COVERS, filename));
        usedCovers.add(filename);
        cover = `covers/${filename}${query ? '?' + query : ''}`;
      }
    }

    return {
      id: g.id,
      title: g.title,
      url: cleanPublicUrl(g.url),
      model: g.model || 'Astra 6.3',
      platform: g.platform || 'Web',
      description: g.description || '',
      tags: Array.isArray(g.tags) ? g.tags : [],
      multiplayer: Boolean(g.multiplayer),
      magFavorite: Boolean(g.favorite),
      following: Boolean(g.following),
      collection: g.collection || '',
      cover,
      icon,
      note: g.note || '',
      createdAt: g.createdAt || new Date().toISOString(),
    };
  });

  // Remove stale covers no longer referenced in catalog
  for (const file of fs.readdirSync(DEST_COVERS)) {
    if (!usedCovers.has(file)) {
      fs.unlinkSync(path.join(DEST_COVERS, file));
    }
  }

  // Copy used + curated icons
  const copiedIcons = [];
  for (const icon of [...usedIcons].sort()) {
    const src = path.join(SOURCE_ICONS, icon);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(DEST_ICONS, icon));
      copiedIcons.push(icon);
    }
  }

  const catalog = {
    version: 1,
    curator: 'Magnifico',
    updatedAt: new Date().toISOString(),
    collections: Array.isArray(lib.collections) ? lib.collections : [],
    icons: copiedIcons,
    platforms,
    games,
  };

  const outPath = path.join(DEST_DATA, 'catalog.json');
  fs.writeFileSync(outPath + '.tmp', JSON.stringify(catalog, null, 2), 'utf8');
  fs.renameSync(outPath + '.tmp', outPath);

  console.log(
    `Synced MI-games: ${games.length} games (${games.filter((g) => g.magFavorite).length} Mag Favorites), ${usedCovers.size} covers, ${platforms.length} platforms, ${copiedIcons.length} icons.`
  );
}

sync();
