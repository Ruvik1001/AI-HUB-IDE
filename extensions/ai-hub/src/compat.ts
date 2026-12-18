/**
 * Startup compatibility + duplicate-install checks (Extension API only).
 */
import * as vscode from "vscode";
import { parseEnginesMinimum, uniqueNormalizedPaths, versionGte } from "./compatPure";
import { extensionVersion } from "./version";

const EXT_ID = "ai-hub.ai-hub";

export type CompatReport = {
  ok: boolean;
  extensionVersion: string;
  hostVersion: string;
  enginesOk: boolean;
  duplicateInstalls: string[];
  messages: string[];
};

export function checkExtensionHostCompat(
  extensionPath: string,
  packageEnginesVscode: string | undefined,
  allExtensions: readonly vscode.Extension<unknown>[]
): CompatReport {
  const messages: string[] = [];
  const hostVersion = vscode.version;
  const ver = extensionVersion(extensionPath);
  const min = parseEnginesMinimum(packageEnginesVscode);
  const enginesOk = min ? versionGte(hostVersion, min) : true;
  if (!enginesOk && min) {
    messages.push(
      `Host Code-OSS ${hostVersion} is below extension engines.vscode minimum ${min}`
    );
  }

  const duplicates = allExtensions
    .filter((e) => e.id.toLowerCase() === EXT_ID.toLowerCase())
    .map((e) => e.extensionUri.fsPath);

  const uniquePaths = uniqueNormalizedPaths(duplicates);
  if (uniquePaths.length > 1) {
    messages.push(
      `Duplicate ${EXT_ID} installs detected (${uniquePaths.length}). Uninstall the gallery or bundled copy so only one remains; updates should come from a single source.`
    );
  }

  return {
    ok: enginesOk && uniquePaths.length <= 1,
    extensionVersion: ver,
    hostVersion,
    enginesOk,
    duplicateInstalls: uniquePaths,
    messages,
  };
}

export async function runStartupCompatChecks(
  context: vscode.ExtensionContext,
  output: vscode.OutputChannel
): Promise<CompatReport> {
  let engines: string | undefined;
  try {
    const pkg = JSON.parse(
      Buffer.from(
        await vscode.workspace.fs.readFile(vscode.Uri.joinPath(context.extensionUri, "package.json"))
      ).toString("utf8")
    );
    engines = pkg?.engines?.vscode;
  } catch {
    engines = "^1.90.0";
  }

  const report = checkExtensionHostCompat(
    context.extensionPath,
    engines,
    vscode.extensions.all
  );
  output.appendLine(
    `AI-HUB compat: ext=${report.extensionVersion} host=${report.hostVersion} ok=${report.ok}`
  );
  for (const m of report.messages) {
    output.appendLine(`compat: ${m}`);
  }
  if (!report.enginesOk) {
    void vscode.window.showErrorMessage(`AI Hub: incompatible editor version (${report.hostVersion})`);
  } else if (
    report.duplicateInstalls.length > 1 &&
    vscode.workspace.getConfiguration("aihub").get<boolean>("warnOnDuplicateInstall") !== false
  ) {
    void vscode.window.showWarningMessage(
      "AI Hub: duplicate extension installs — see Output “AI Hub”"
    );
  }
  return report;
}
