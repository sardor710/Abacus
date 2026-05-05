import { useQuery } from '@tanstack/react-query';
import { supabase } from '../supabase';
import { queryKeys } from '../query';
import { HeroAd } from '@actra/shared';

export function useHeroAds() {
  return useQuery({
    queryKey: queryKeys.heroAds.active,
    queryFn: async (): Promise<HeroAd[]> => {
      const now = new Date().toISOString();

      const { data, error } = await supabase
        .from('hero_ads')
        .select('*')
        .eq('is_active', true)
        .or(`start_date.is.null,start_date.lte.${now}`)
        .or(`end_date.is.null,end_date.gte.${now}`)
        .order('display_order', { ascending: true });

      if (error) throw error;
      return data || [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}











