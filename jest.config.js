import { createDefaultPreset } from "ts-jest";

const tsJestPreset = createDefaultPreset({
  useESM: true,
});

/** @type {import("jest").Config} **/
export default {
  ...tsJestPreset,
  testEnvironment: "node",
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  transform: {
    ...tsJestPreset.transform,
  },
  setupFilesAfterEnv: ['<rootDir>/src/tests/jest.setup.ts']
};