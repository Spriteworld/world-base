import blank from '@Tileset/blank.png';

import animated_grass from '@Tileset/animated_grass.png';
import animated_grass_json from '@Tileset/animated_grass.json';
import animation_sheet from '@Tileset/animation.png';

import caves      from '@Tileset/caves.png';
import caves_json from '@Tileset/caves.json';

import gen3inside from '@Tileset/gen3_inside.png';
import gen3inside_json from '@Tileset/gen3_inside.json';
import gen3outside from '@Tileset/gen3_outside.png';
import gen3outside_json from '@Tileset/gen3_outside.json';

import gen3_gyms_inside from '@Tileset/gen3_gyms_inside.png';
import gen3_gyms_inside_json from '@Tileset/gen3_gyms_inside.json';

import rse_inside from '@Tileset/rse_inside.png';
import rse_inside_json from '@Tileset/rse_inside.json';
import rse_outside from '@Tileset/rse_outside.png';
import rse_outside_json from '@Tileset/rse_outside.json';


import * as ow_pokemon_dimensions from '@Worlds/_base/pokemon/overworld/pokemon/files.json';
import * as ow_pokemon_shiny_dimensions from '@Worlds/_base/pokemon/overworld/pokemon_shiny/files.json';

import statuses_sheet from '@Tileset/statuses.png';
import pokecenter_ball    from '@Tileset/pokecenter_ball.png';
import pokecenter_monitor from '@Tileset/pokecenter_monitor.png';
import hof_monitor        from '@Tileset/hof_monitor.png';
import rock_smash_rock    from '@Tileset/rock_smash_rock.png';
import tm_ball            from '@Tileset/tm_ball.png';
import berry_trees        from '@Tileset/berry_trees.png';
import berry_sparkle      from '@Tileset/berry_sparkle.png';
import terrain            from '@Tileset/terrain.png';
import bubble             from '@Tileset/bubble.png';
import ash_puff           from '@Tileset/ash_puff.png';
import weather_ash        from '@Tileset/weather_ash.png';
import weather_leaf       from '@Tileset/weather_leaf.png';
import weather_petal      from '@Tileset/weather_petal.png';
import weather_wind       from '@Tileset/weather_wind.png';
import brendan_underwater from '@Worlds/_base/characters/sprites/brendan_underwater.png';
import may_underwater     from '@Worlds/_base/characters/sprites/may_underwater.png';
import fly_bird           from '@Tileset/fly_bird.png';
import doors              from '@Tileset/doors.png';
import follower_balls     from '@Tileset/follower_balls.png';
import itemfinder_arrow   from '@Tileset/itemfinder_arrow.png';
import step_effects       from '@Tileset/step_effects.png';
import emotes             from '@Tileset/emotes.png';
import follower_emotes    from '@Tileset/follower_emotes.png';
import raise_hand         from '@Tileset/raise_hand.png';
import raise_hand_wide    from '@Tileset/raise_hand_wide.png';

import base_surf    from '@Worlds/_base/characters/sprites/base_surf.png';
import red          from '@Worlds/_base/characters/sprites/red.png';
import red_bike     from '@Worlds/_base/characters/sprites/red_bike.png';
import red_run      from '@Worlds/_base/characters/sprites/red_run.png';
import red_surf     from '@Worlds/_base/characters/sprites/red_surf.png';
import red_fish     from '@Worlds/_base/characters/sprites/red_fish.png';
import leaf         from '@Worlds/_base/characters/sprites/leaf.png';
import leaf_bike    from '@Worlds/_base/characters/sprites/leaf_bike.png';
import leaf_run     from '@Worlds/_base/characters/sprites/leaf_run.png';
import leaf_surf    from '@Worlds/_base/characters/sprites/leaf_surf.png';
import leaf_fish    from '@Worlds/_base/characters/sprites/leaf_fish.png';
import brendan      from '@Worlds/_base/characters/sprites/brendan.png';
import brendan_bike from '@Worlds/_base/characters/sprites/brendan_bike.png';
import brendan_surf from '@Worlds/_base/characters/sprites/brendan_surf.png';
import brendan_fish from '@Worlds/_base/characters/sprites/brendan_fish.png';
import may          from '@Worlds/_base/characters/sprites/may.png';
import may_bike     from '@Worlds/_base/characters/sprites/may_bike.png';
import may_surf     from '@Worlds/_base/characters/sprites/may_surf.png';
import may_fish     from '@Worlds/_base/characters/sprites/may_fish.png';

import trainers, { sprites, trainer } from '@Worlds/_base/characters';

const _pokemonGlob      = import.meta.glob('../pokemon/overworld/pokemon/*.png',       { eager: false, query: '?url', import: 'default' });
const _pokemonShinyGlob = import.meta.glob('../pokemon/overworld/pokemon_shiny/*.png',  { eager: false, query: '?url', import: 'default' });

const pokemon = Object.fromEntries(
  Object.entries(_pokemonGlob).map(([path, factory]) => [
    path.split('/').pop().replace('.png', '').padStart(3, '0'),
    factory,
  ])
);

const pokemon_shiny = Object.fromEntries(
  Object.entries(_pokemonShinyGlob).map(([path, factory]) => [
    path.split('/').pop().replace('.png', ''),
    factory,
  ])
);

export default {
  blank,
  animated_grass,
  animated_grass_json,
  animation_sheet,
  caves,
  caves_json,
  gen3inside,
  gen3inside_json,
  gen3outside,
  gen3outside_json,
  gen3_gyms_inside,
  gen3_gyms_inside_json,
  rse_inside,
  rse_inside_json,
  rse_outside,
  rse_outside_json,

  base_surf,

  red,
  red_bike,
  red_run,
  red_surf,
  red_fish,
  leaf,
  leaf_bike,
  leaf_run,
  leaf_surf,
  leaf_fish,
  brendan,
  brendan_bike,
  brendan_surf,
  brendan_fish,
  may,
  may_bike,
  may_surf,
  may_fish,

  sprites,
  trainers,
  trainer,

  ow_pokemon_dimensions,
  ow_pokemon_shiny_dimensions,
  pokemon,
  pokemon_shiny,

  statuses_sheet,
  pokecenter_ball,
  pokecenter_monitor,
  hof_monitor,
  rock_smash_rock,
  tm_ball,
  berry_trees,
  berry_sparkle,
  terrain,
  bubble,
  ash_puff,
  weather_ash,
  weather_leaf,
  weather_petal,
  weather_wind,
  brendan_underwater,
  may_underwater,
  fly_bird,
  doors,
  follower_balls,
  itemfinder_arrow,
  step_effects,
  emotes,
  follower_emotes,
  raise_hand,
  raise_hand_wide,
};
