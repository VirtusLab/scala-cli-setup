// Pure helpers, kept free of side effects (no inputs read, no commands run) so that they can be unit tested.

const actionContact = 'https://github.com/VirtusLab/scala-cli-setup'

// Default major version of the action, used when the ref it's run from doesn't tell its version.
const actionDefaultVersion = '1'

// The action version from the ref it's run from (GITHUB_ACTION_REF, e.g. 'v1' or 'v1.9.0'),
// if that ref is a version tag (it can also be a branch or a commit SHA, or be empty for a local action).
function actionVersion(actionRef: string | undefined): string {
  const match = /^v?(\d+(?:\.\d+)*)$/.exec(actionRef ?? '')
  return match ? match[1] : actionDefaultVersion
}

// The major.minor part of a coursier version (e.g. '2.1.25-M19' -> '2.1'), if it looks like one.
function coursierMajorMinor(csVersion: string): string | undefined {
  const match = /^(\d+\.\d+)(?:[.-]|$)/.exec(csVersion)
  return match ? match[1] : undefined
}

// The User-Agent coursier sends on behalf of this action, in the RFC 9110 `product (comment)` format,
// as asked by Maven Central (https://central.sonatype.org/faq/429-tooling-provider/), e.g.
// 'scala-cli-setup/1 (+https://github.com/VirtusLab/scala-cli-setup; ci) Coursier/2.1'
export function coursierUserAgent(
  actionRef: string | undefined,
  csVersion: string,
  isCI: boolean,
): string {
  const comment = [`+${actionContact}`, ...(isCI ? ['ci'] : [])].join('; ')
  const csMajorMinor = coursierMajorMinor(csVersion)
  const coursierProduct = csMajorMinor ? ` Coursier/${csMajorMinor}` : ''
  return `scala-cli-setup/${actionVersion(actionRef)} (${comment})${coursierProduct}`
}

const coursierUserAgentProperty = 'coursier.http.agent'

// The argument passing the User-Agent to the coursier native launcher, which handles `-J-D` arguments itself.
export function coursierUserAgentArg(userAgent: string): string {
  return `-J-D${coursierUserAgentProperty}=${userAgent}`
}

// The JAVA_TOOL_OPTIONS value passing the User-Agent to the JVM-based coursier launcher,
// which doesn't handle `-J` arguments, keeping any options already there.
export function javaToolOptionsWithUserAgent(
  existing: string | undefined,
  userAgent: string,
): string {
  const option = `"-D${coursierUserAgentProperty}=${userAgent.replace(/"/g, '')}"`
  return existing?.trim() ? `${existing.trim()} ${option}` : option
}

// Parses the `apps` input: a whitespace-separated list of app names, possibly empty.
export function parseApps(input: string): string[] {
  return input.split(/\s+/).filter(Boolean)
}

// The apps to pass to `cs install`: the extra apps from the `apps` input, then Scala CLI itself.
export function appsToInstall(appsInput: string, scalaCLIVersion: string): string[] {
  return [...parseApps(appsInput), `scala-cli${scalaCLIVersion ? `:${scalaCLIVersion}` : ''}`]
}
