import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  appsToInstall,
  coursierUserAgent,
  coursierUserAgentArg,
  javaToolOptionsWithUserAgent,
  parseApps,
} from '../src/utils.ts'

describe('coursierUserAgent', () => {
  it('uses the action version from a version tag ref', () => {
    assert.equal(
      coursierUserAgent('v1', '12.34.5', true),
      'scala-cli-setup/1 (+https://github.com/VirtusLab/scala-cli-setup; ci) Coursier/12.34',
    )
    assert.equal(
      coursierUserAgent('v1.10.2', '12.34.5', true),
      'scala-cli-setup/1.10.2 (+https://github.com/VirtusLab/scala-cli-setup; ci) Coursier/12.34',
    )
  })
  it('defaults the action version when the ref is not a version tag', () => {
    for (const ref of [undefined, '', 'main', 'cd75c57bd4c0ffee', 'v1-beta']) {
      assert.ok(coursierUserAgent(ref, '12.34.5', true).startsWith('scala-cli-setup/1 ('), ref)
    }
  })
  it('only adds the ci token on CI', () => {
    assert.equal(
      coursierUserAgent('v1', '12.34.5', false),
      'scala-cli-setup/1 (+https://github.com/VirtusLab/scala-cli-setup) Coursier/12.34',
    )
  })
  it('handles coursier milestone versions', () => {
    assert.ok(coursierUserAgent('v1', '12.34.5-M6', true).endsWith(' Coursier/12.34'))
  })
  it('leaves out the coursier version when it cannot be parsed', () => {
    assert.equal(
      coursierUserAgent('v1', 'latest', true),
      'scala-cli-setup/1 (+https://github.com/VirtusLab/scala-cli-setup; ci)',
    )
  })
})

describe('coursierUserAgentArg', () => {
  it('passes the agent as a coursier.http.agent Java property', () => {
    assert.equal(coursierUserAgentArg('foo/1 (bar)'), '-J-Dcoursier.http.agent=foo/1 (bar)')
  })
})

describe('javaToolOptionsWithUserAgent', () => {
  it('quotes the option, as the agent contains spaces', () => {
    assert.equal(
      javaToolOptionsWithUserAgent(undefined, 'foo/1 (bar)'),
      '"-Dcoursier.http.agent=foo/1 (bar)"',
    )
    assert.equal(javaToolOptionsWithUserAgent(' ', 'foo/1'), '"-Dcoursier.http.agent=foo/1"')
  })
  it('keeps existing options', () => {
    assert.equal(
      javaToolOptionsWithUserAgent('-Xmx1g', 'foo/1'),
      '-Xmx1g "-Dcoursier.http.agent=foo/1"',
    )
  })
})

describe('parseApps', () => {
  it('splits on whitespace', () => {
    assert.deepEqual(parseApps('sbt sbtn  ammonite\tbloop'), ['sbt', 'sbtn', 'ammonite', 'bloop'])
  })
  it('returns nothing for an empty or blank input', () => {
    assert.deepEqual(parseApps(''), [])
    assert.deepEqual(parseApps('   '), [])
  })
  it('ignores leading and trailing whitespace', () => {
    assert.deepEqual(parseApps(' sbtn '), ['sbtn'])
  })
})

describe('appsToInstall', () => {
  it('installs Scala CLI alone for an empty apps input (the default)', () => {
    assert.deepEqual(appsToInstall('', '1.19.0'), ['scala-cli:1.19.0'])
    assert.deepEqual(appsToInstall(' ', '1.19.0'), ['scala-cli:1.19.0'])
  })
  it('installs the extra apps before Scala CLI', () => {
    assert.deepEqual(appsToInstall('sbtn bloop', '1.19.0'), ['sbtn', 'bloop', 'scala-cli:1.19.0'])
  })
  it('installs the latest Scala CLI for an empty version', () => {
    assert.deepEqual(appsToInstall('sbtn', ''), ['sbtn', 'scala-cli'])
  })
})
