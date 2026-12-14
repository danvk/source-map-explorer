import { strict as assert } from 'assert';
import snapshot from '@smpx/snap-shot-it';

import { getWebTreeMapData, makeMergedTreeDataMap, WebTreeData } from '../../src/lib/html';

import type { FileDataMap } from '../../src/lib/types';

describe('html', () => {
  describe('makeMergedTreeDataMap', () => {
    it('should return merged webtreemap data', () => {
      const fileDataMaps: WebTreeData[] = [
        {
          name: 'dist/a.js',
          data: {
            name: 'src',
            data: {
              $area: 10,
            },
            children: [
              {
                name: 'a1.js',
                data: { $area: 7 },
              },
              {
                name: 'a2.js',
                data: { $area: 3 },
              },
            ],
          },
        },
        {
          name: 'dist/b.js',
          data: {
            name: 'src/b',
            data: { $area: 13 },
            children: [
              {
                name: 'b1.js',
                data: { $area: 1 },
              },
              {
                name: 'b2.js',
                data: { $area: 4 },
              },
              {
                name: 'b3.js',
                data: { $area: 8 },
              },
            ],
          },
        },
      ];

      snapshot(makeMergedTreeDataMap(fileDataMaps));
    });
  });

  describe('getWebTreeMapData', () => {
    it('should collapse non-contributing nodes', () => {
      const fileDataMap: FileDataMap = {
        'a/b/c.js': { size: 1 },
        'd/e.js': { size: 2 },
        'd/f.js': { size: 3 },
        'd/g/h.js': { size: 4 },
        'd/g/i.js': { size: 5 },
        'd/j/i.js': { size: 6 },
        z: { size: 7 },
      };

      snapshot(getWebTreeMapData(fileDataMap));
    });

    it('should not split webpack:/// when collapsing non-contributing nodes', () => {
      const fileDataMap: FileDataMap = {
        'webpack:///a/b/c.js': { size: 1 },
        'webpack:///d/e.js': { size: 2 },
        'webpack:///d/f.js': { size: 3 },
        'd/webpack:///g/h.js': { size: 4 },
        'd/webpack:///g/i.js': { size: 5 },
        'd/j/i.js': { size: 6 },
        z: { size: 7 },
      };

      snapshot(getWebTreeMapData(fileDataMap));
    });

    it('preserves webpack:// in shared and collapsed CSS source paths', () => {
      const files: FileDataMap = {
        'webpack://src/components/Header.css': { size: 2 },
        'webpack://src/index.css': { size: 3 },
      };

      const shared = getWebTreeMapData(files).children?.[0];
      assert.equal(shared?.name, 'webpack://');
      assert.equal(shared?.children?.[0].name, 'src');
      assert.equal(shared?.data.$area, 5);

      const collapsed = getWebTreeMapData({
        'webpack://src/index.css': files['webpack://src/index.css'],
      });
      assert.equal(collapsed.children?.[0].name, 'webpack://src/index.css');
    });

    it('should not create node for zero size files', () => {
      const fileDataMap: FileDataMap = {
        'a/b/c.js': { size: 1 },
        'd/e.js': { size: 2 },
        'd/f.js': { size: 3 },
        'd/g/h.js': { size: 4 },
        'd/j/k.js': { size: 5 },
        '[unmapped]': { size: 0 },
      };

      snapshot(getWebTreeMapData(fileDataMap));
    });

    it('should add coverage data and background color', () => {
      const fileDataMap: FileDataMap = {
        'a/b/c.js': { size: 1, coveredSize: 1 },
        'd/e.js': { size: 2, coveredSize: 1 },
        'd/f.js': { size: 3, coveredSize: 2 },
        'd/g/h.js': { size: 4, coveredSize: 3 },
        'd/j/k.js': { size: 5, coveredSize: 2 },
        z: { size: 6, coveredSize: 0 },
      };

      snapshot(getWebTreeMapData(fileDataMap));
    });

    it('should merge mixed paths', () => {
      const fileDataMap: FileDataMap = {
        'c:/a/b/c.js': { size: 1 },
        'c:\\d\\e.js': { size: 2 },
        'c:/d/f.js': { size: 3 },
        'c:\\d\\g\\h.js': { size: 4 },
        'c:/d/g/i.js': { size: 5 },
        'c:\\d\\j\\i.js': { size: 6 },
      };

      snapshot(getWebTreeMapData(fileDataMap));
    });
  });
});
