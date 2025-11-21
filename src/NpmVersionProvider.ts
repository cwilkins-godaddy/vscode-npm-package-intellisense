import * as vscode from 'vscode';
import { NpmRegistryService } from './NpmRegistryService';

export class NpmVersionProvider implements vscode.CompletionItemProvider {
  private registryService: NpmRegistryService;

  constructor() {
    this.registryService = new NpmRegistryService();
  }

  public async provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    token: vscode.CancellationToken,
    context: vscode.CompletionContext
  ): Promise<vscode.CompletionItem[]> {
    const line = document.lineAt(position);
    const lineText = line.text;

    // Simple regex to check if we are in a dependency property
    // Looks for "packageName": "|"
    // This is a naive check, a proper JSON parser would be more robust but complex.
    // We want to match: "pkg": "CURSOR" or "pkg": "^CURSOR"
    const dependencyRegex = /"([^"]+)"\s*:\s*"([^"]*)$/;
    const match = lineText.substring(0, position.character).match(dependencyRegex);

    if (!match) {
      return [];
    }

    const packageName = match[1];
    // We could use the current prefix to filter, but VS Code handles fuzzy matching well.

    // Verify we are in a dependencies block (naive check by looking backwards)
    // In a real extension we should parse the JSON tree.
    // For this MVP, we'll assume if it looks like a dependency, it is one.
    // Or we can check if the file is package.json
    if (!document.fileName.endsWith('package.json')) {
      return [];
    }

    const versions = await this.registryService.getVersions(packageName);

    return versions.map(version => {
      const item = new vscode.CompletionItem(version, vscode.CompletionItemKind.Value);
      item.detail = `v${version}`;
      return item;
    });
  }
}
