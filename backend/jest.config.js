module.exports = {
  testEnvironment: 'node',
  testPathIgnorePatterns: ['/node_modules/', '__tests__/setup.js'],
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'controllers/**/*.js',
    'middleware/**/*.js',
    'services/**/*.js',
    'routes/**/*.js'
  ]
};
