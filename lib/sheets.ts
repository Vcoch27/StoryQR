/**
 * Google Sheets reader using Visualization API (public sheets)
 * Fetches from public Sheets without authentication
 */

const SPREADSHEET_ID = '1kJUL05j0WkOjJcseVP5K0dAl36G9JhDOMtP4N4jwgUI';

// In-memory cache with TTL
interface CacheEntry {
  data: SheetRow[];
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export interface SheetRow {
  [key: string]: string | number | null;
}

/**
 * Parse Google Visualization API JSON response
 * Format: google.visualization.Query.setResponse({...})
 */
function parseVisualizationJSON(text: string): SheetRow[] {
  try {
    // Remove callback wrapper - use multiline flag instead of 's' flag
    const jsonMatch = text.match(/google\.visualization\.Query\.setResponse\(([\s\S]*)\);?$/);
    if (!jsonMatch) {
      throw new Error('Invalid Visualization API response format');
    }

    const parsed = JSON.parse(jsonMatch[1]);

    if (parsed.status === 'error') {
      throw new Error(
        `Sheets API error: ${parsed.errors?.[0]?.detailed_message || 'Unknown error'}`
      );
    }

    const table = parsed.table;
    if (!table || !table.cols || !table.rows) {
      return [];
    }

    // Extract column names from cols
    const columns = table.cols.map(
      (col: { label?: string; id?: string }) => col.label || col.id || ''
    );

    // Map rows to objects
    const rows: SheetRow[] = table.rows.map((row: { c: Array<{ v: unknown } | null> }) => {
      const obj: SheetRow = {};
      row.c.forEach((cell, idx) => {
        const colName = columns[idx];
        if (colName) {
          const value = cell?.v ?? null;
          // Type guard: ensure value is string, number, or null
          obj[colName] =
            typeof value === 'string' || typeof value === 'number' || value === null
              ? value
              : String(value);
        }
      });
      return obj;
    });

    return rows;
  } catch (error) {
    console.error('Failed to parse Visualization API response:', error);
    throw new Error('Failed to parse sheet data');
  }
}

/**
 * Fetch sheet data using Google Visualization API
 * NO CACHE - Always fetch fresh data for real-time updates from Sheets
 */
async function fetchSheetJSON(sheetName: string, query?: string): Promise<SheetRow[]> {
  // Build URL
  const baseUrl = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq`;
  const params = new URLSearchParams({
    tqx: 'out:json',
    sheet: sheetName,
  });

  if (query) {
    params.set('tq', query);
  }

  const url = `${baseUrl}?${params.toString()}`;

  try {
    const res = await fetch(url, {
      cache: 'no-store', // Disable Next.js cache - always fetch fresh
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    }

    const text = await res.text();
    const rows = parseVisualizationJSON(text);

    return rows;
  } catch (error) {
    console.error(`Failed to fetch sheet "${sheetName}":`, error);
    throw new Error(`Failed to fetch sheet data: ${sheetName}`);
  }
}

/**
 * Fetch WebsiteData sheet (products)
 * Optional: filter by status='active'
 */
export async function fetchWebsiteData(activeOnly = true): Promise<SheetRow[]> {
  const query = activeOnly ? "select * where M = 'active'" : undefined;
  return fetchSheetJSON('WebsiteData', query);
}

/**
 * Fetch Vendors sheet
 */
export async function fetchVendors(): Promise<SheetRow[]> {
  return fetchSheetJSON('Vendors');
}

/**
 * Clear cache (useful for testing/dev)
 */
export function clearCache(): void {
  cache.clear();
}
