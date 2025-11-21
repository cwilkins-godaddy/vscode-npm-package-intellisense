import * as vscode from 'vscode';
import { NpmVersionProvider } from './NpmVersionProvider';

export function activate(context: vscode.ExtensionContext) {
  console.log('Extension "vscode-npm-package-intellisense" is now active!');

  const provider = new NpmVersionProvider();

  const triggerCharacters = ['"', ':']; // Trigger when typing quote or colon (though usually it's inside the string)

  const selector: vscode.DocumentSelector = { scheme: 'file', language: 'json', pattern: '**/package.json' };

  const subscription = vscode.languages.registerCompletionItemProvider(
    selector,
    provider,
    ...triggerCharacters
  );

  context.subscriptions.push(subscription);
}

export function deactivate() { }
