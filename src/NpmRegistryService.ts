import axios from 'axios';

export class NpmRegistryService {
  private cache: Map<string, string[]> = new Map();

  public async getVersions(packageName: string): Promise<string[]> {
    if (this.cache.has(packageName)) {
      return this.cache.get(packageName)!;
    }

    try {
      const response = await axios.get(`https://registry.npmjs.org/${packageName}`);
      const data = response.data;

      if (data && data.versions) {
        // Get all version keys
        const versions = Object.keys(data.versions);

        // Ideally we sort them, but Object.keys might not be sorted.
        // Let's reverse them to show latest first if they come in order,
        // or we could use the 'time' field to sort accurately.
        // For now, let's just return them reversed as a heuristic for "latest usually at bottom"
        // A better approach is to use semver to sort, but let's start simple.
        const sortedVersions = versions.reverse();

        this.cache.set(packageName, sortedVersions);
        return sortedVersions;
      }
    } catch (error) {
      console.error(`Failed to fetch versions for ${packageName}:`, error);
    }

    return [];
  }
}
