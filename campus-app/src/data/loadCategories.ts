import type { Category } from '@/types/category';
import { supabase } from '../../utils/supabase';

type Catalogue = { categories: Category[]; message: string };

export const loadingCatalogue: Catalogue = { categories: [], message: 'Loading categories…' };

// Each tab starts one request on mount and returns this cleanup to useEffect.
export function loadCategories(onResult: (catalogue: Catalogue) => void) {
  let active = true;

  async function fetchCategories() {
    if (!supabase) {
      onResult({
        categories: [],
        message: 'Catalogue setup is incomplete. Check the Supabase URL and publishable key in .env.local.',
      });
      return;
    }

    try {
      const { data, error } = await supabase
        .from('category')
        .select('id, name, image')
        .order('id');

      if (!active) return;
      if (error) throw error;

      const categories = data.map(({ id, name, image }) => ({ id: String(id), name, image }));
      onResult({
        categories,
        message: categories.length === 0 ? 'No categories are available yet.' : '',
      });
    } catch {
      if (active) {
        onResult({
          categories: [],
          message: 'Could not load categories. Check your connection and reopen the app.',
        });
      }
    }
  }

  void fetchCategories();
  return () => {
    active = false;
  };
}
