import { trackSearchValidated } from '@/utils/tracking'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

type SimpleSearchOptions = {
  trackingSource: () => string
  endpoint?: () => string | null
  endpointParams?: () => Record<string, string>
}

export const useSimpleSearch = (options: SimpleSearchOptions) => {
  const router = useRouter()
  const query = ref('')

  const doSearch = async (q: string) => {
    if (q) {
      trackSearchValidated(q, options.trackingSource())
    }
    const params = options.endpointParams?.() ?? {}
    await router.push({
      path: options.endpoint?.() || router.resolve({ name: 'datasets' }).href,
      query: q ? { ...params, q } : params
    })
    query.value = ''
  }

  // DsfrSearchBar emits search on Enter keydown, then again on the native form submit
  // so we ignore the double input when in a search context
  const preventEnterSubmit = (event: KeyboardEvent) => {
    if (
      event.target instanceof HTMLInputElement &&
      event.target.type === 'search'
    ) {
      event.preventDefault()
    }
  }

  return { query, doSearch, preventEnterSubmit }
}
