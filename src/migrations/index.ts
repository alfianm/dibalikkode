import * as migration_20261105_044633_initial from './20261105_044633_initial';
import * as migration_20261105_063217_beranda from './20261105_063217_beranda';
import * as migration_20261105_065647_seri_snippet_kunjungan from './20261105_065647_seri_snippet_kunjungan';
import * as migration_20261105_160555_glosarium_umpan_balik_newsletter from './20261105_160555_glosarium_umpan_balik_newsletter';
import * as migration_20261105_221857_iklan from './20261105_221857_iklan';

export const migrations = [
  {
    up: migration_20261105_044633_initial.up,
    down: migration_20261105_044633_initial.down,
    name: '20261105_044633_initial',
  },
  {
    up: migration_20261105_063217_beranda.up,
    down: migration_20261105_063217_beranda.down,
    name: '20261105_063217_beranda',
  },
  {
    up: migration_20261105_065647_seri_snippet_kunjungan.up,
    down: migration_20261105_065647_seri_snippet_kunjungan.down,
    name: '20261105_065647_seri_snippet_kunjungan',
  },
  {
    up: migration_20261105_160555_glosarium_umpan_balik_newsletter.up,
    down: migration_20261105_160555_glosarium_umpan_balik_newsletter.down,
    name: '20261105_160555_glosarium_umpan_balik_newsletter',
  },
  {
    up: migration_20261105_221857_iklan.up,
    down: migration_20261105_221857_iklan.down,
    name: '20261105_221857_iklan'
  },
];
