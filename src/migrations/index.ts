import * as migration_20251112_075632 from './20251112_075632';
import * as migration_20251112_081138 from './20251112_081138';
import * as migration_20251112_085530 from './20251112_085530';

export const migrations = [
  {
    up: migration_20251112_075632.up,
    down: migration_20251112_075632.down,
    name: '20251112_075632',
  },
  {
    up: migration_20251112_081138.up,
    down: migration_20251112_081138.down,
    name: '20251112_081138',
  },
  {
    up: migration_20251112_085530.up,
    down: migration_20251112_085530.down,
    name: '20251112_085530',
  },
];
