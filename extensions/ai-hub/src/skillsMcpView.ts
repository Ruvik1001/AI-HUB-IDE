/**
 * Skills / MCP grant visibility — TreeView (Extension API).
 * Does not allow arbitrary server config; read-only from Hub APIs.
 */
import * as vscode from "vscode";
import { api, ensureToken, token } from "./api";

type Node = {
  id: string;
  label: string;
  description?: string;
  tooltip?: string;
  children?: Node[];
};

export class SkillsMcpProvider implements vscode.TreeDataProvider<Node> {
  private _onDidChange = new vscode.EventEmitter<Node | undefined | void>();
  readonly onDidChangeTreeData = this._onDidChange.event;
  private root: Node[] = [];

  refresh(): void {
    void this.load();
  }

  getTreeItem(element: Node): vscode.TreeItem {
    const item = new vscode.TreeItem(
      element.label,
      element.children?.length
        ? vscode.TreeItemCollapsibleState.Expanded
        : vscode.TreeItemCollapsibleState.None
    );
    item.id = element.id;
    item.description = element.description;
    item.tooltip = element.tooltip;
    return item;
  }

  getChildren(element?: Node): Thenable<Node[]> {
    if (!element) return Promise.resolve(this.root);
    return Promise.resolve(element.children || []);
  }

  private async load(): Promise<void> {
    if (!token()) {
      this.root = [
        {
          id: "auth",
          label: "Not signed in",
          description: "Run AI Hub: Setup Wizard",
          tooltip: "Skills/MCP state requires Hub authentication",
        },
      ];
      this._onDidChange.fire();
      return;
    }
    if (!ensureToken()) return;

    const skillsChildren: Node[] = [];
    const mcpChildren: Node[] = [];

    try {
      const skills = await api("GET", "/api/v1/skills").catch(() => null);
      const list = Array.isArray(skills) ? skills : skills?.items || skills?.skills || [];
      if (Array.isArray(list) && list.length) {
        for (const s of list.slice(0, 50)) {
          const name = String(s.name || s.id || "skill");
          const status = String(s.status || s.state || s.enabled || "");
          skillsChildren.push({
            id: `skill-${name}`,
            label: name,
            description: status,
            tooltip: String(s.description || s.risk || "").slice(0, 500),
          });
        }
      } else {
        skillsChildren.push({
          id: "skills-empty",
          label: "(no skills returned)",
          description: "Hub may hide skills without admin policy",
        });
      }
    } catch (e) {
      skillsChildren.push({
        id: "skills-err",
        label: "Skills unavailable",
        description: e instanceof Error ? e.message : String(e),
      });
    }

    try {
      const grants = await api("GET", "/api/v1/mcp/grants").catch(() =>
        api("GET", "/api/v1/mcp/servers").catch(() => null)
      );
      const list = Array.isArray(grants) ? grants : grants?.items || grants?.grants || [];
      if (Array.isArray(list) && list.length) {
        for (const g of list.slice(0, 50)) {
          const name = String(g.name || g.server || g.id || "mcp");
          const risk = String(g.risk || g.permission || g.scopes || "");
          mcpChildren.push({
            id: `mcp-${name}`,
            label: name,
            description: risk,
            tooltip: `Grant/state: ${String(g.state || g.status || "unknown")} · config changes require Hub admin policy`,
          });
        }
      } else {
        mcpChildren.push({
          id: "mcp-empty",
          label: "(no MCP grants)",
          description: "Cannot add servers from the IDE",
        });
      }
    } catch (e) {
      mcpChildren.push({
        id: "mcp-err",
        label: "MCP unavailable",
        description: e instanceof Error ? e.message : String(e),
      });
    }

    this.root = [
      { id: "skills", label: "Skills", children: skillsChildren },
      {
        id: "mcp",
        label: "MCP grants",
        tooltip: "Read-only. Arbitrary MCP server config is blocked in the IDE.",
        children: mcpChildren,
      },
    ];
    this._onDidChange.fire();
  }
}

export function registerSkillsMcpView(context: vscode.ExtensionContext): SkillsMcpProvider {
  const provider = new SkillsMcpProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider("aihub.skillsMcpView", provider),
    vscode.commands.registerCommand("aihub.refreshSkillsMcp", () => provider.refresh())
  );
  provider.refresh();
  return provider;
}
