import type { BuiltInFilterKey } from '@datagouv/components-next'

export const CUSTOM_FILTER_TYPES = ['select', 'organization_custom'] as const
export type CustomFilterType = (typeof CUSTOM_FILTER_TYPES)[number]

export interface TopicsConf {
  can_add_topics: {
    everyone: boolean
    authorized_users: string[]
  }
}

export interface TopicItemConf {
  id: string
  name: string
}

export interface StaticPageConfig {
  title: string
  id: string
  route: string
  url: string
  meta?: {
    title?: string
    description?: string
  }
}

export interface MenuConfig {
  text: string
  to: string
  external?: boolean
  // renders the entry as a dropdown of these links
  links?: MenuConfig[]
  // DSFR icon class before a dropdown link's text (e.g. fr-icon-calendar-line)
  icon?: string
}

export interface PageFilterValueConf {
  id: string
  name: string
  parent?: string
}

export interface PageFilterFormConf {
  required: boolean
}

export interface PageFilterConf {
  name: string
  id: string
  type: CustomFilterType | BuiltInFilterKey
  advanced?: boolean
  // Page keys this filter applies to in multi-type search. Defaults to the owning page only.
  applies_to_pages?: string[]
  // geozone filter only: restricts suggestions to these levels (e.g. fr:region).
  levels?: string[]
  // geozone filter only: zone ids also suggested, OR-ed with levels (e.g. country:fr).
  zones?: string[]
  child: string | null
  color: string | null
  default_option: string | null
  default_value: string | boolean | null
  use_filter_prefix: boolean | null
  api_param: string | null
  form: PageFilterFormConf | null
  values: PageFilterValueConf[]
}

export type PageUniverseQueryConf = {
  [key: string]: string | number | boolean
}

export type PageBannerConf = {
  title: string
  content: string
  logo?: string
  external_link?: {
    url: string
    label: string
  }
}

export type PageSearchConf = {
  input: string
  placeholder?: string | null
}

export type PageLabelsConf = {
  singular: string
  plural: string
  extended: string
  feminine?: boolean
}

export type PageObjectType = 'datasets' | 'dataservices' | 'topics'

// Minimum a GlobalSearch list page needs. PageConf below adds the fields only
// read by the detail-view chain (DatasetDetailView, DiscussionsList, etc.).
export type PageListConf = {
  object_type: PageObjectType
  list_all: boolean
  filter_prefix: string | null
  universe_query: PageUniverseQueryConf | null
  // Static params added to the list page search only, unlike universe_query
  search_params?: PageUniverseQueryConf
  title: string
  breadcrumb_title: string | null
  icon?: string
  labels: PageLabelsConf
  search: PageSearchConf
  banner: PageBannerConf | null
  default_sort: string | null
  // Former path segments of this page, redirected and still recognized in stored URIs
  legacy_paths?: string[]
  meta?: {
    title?: string
    description?: string
  }
  filters: PageFilterConf[]
}

export type PageConf = PageListConf & {
  resources_tabs: {
    discussions: {
      display: boolean
      create: boolean
      notify_url_override?: boolean
    }
    datasets: {
      display: boolean
    }
    reuses: {
      display: boolean
    }
  }
  editable: boolean
}

export type PagesConf = {
  [key: string]: PageConf
}

export type PagesListConf = {
  [key: string]: PageListConf
}

// Network pages stop at the list view, so PageListConf (not PageConf) is enough.
export type NetworkPageConf = PageListConf & {
  banner: PageBannerConf & { logo: string }
}

// A network is an ordered group of pages nested under /contributors/<slug>,
// one per URL subpath (see networkDefaultPage in utils/config.ts).
export type NetworkConf = {
  pages: { [subpath: string]: NetworkPageConf }
  // Org-list URLs for this network, keyed like `pages` (e.g. organizations.datasets).
  organizations?: Record<string, string>
}

export type NetworkEntriesConf = {
  [slug: string]: NetworkConf
}

export type NetworksConf = {
  tag?: string
  entries: NetworkEntriesConf
}

export type DatasetsConf = {
  add_to_topic: {
    page: string
  } | null
  harvest_backends_quality_warning: string[]
  show_extended_information_panel: boolean
  resources_explorer_enabled?: boolean
  // always on, without the opt-in banner; implies resources_explorer_enabled
  resources_explorer_forced?: boolean
}

interface Logo {
  src?: string
  width?: string
  height?: string
}

export type HeaderConf = {
  admin_shortcut: boolean
  logo?: Logo
  title_image?: Logo
  description?: string
  beta: boolean
  search: {
    display: boolean
    placeholder?: string
    hide_on_home?: boolean
  }
}

type FooterExternalLink = {
  label: string
  href: string
  title: string
}

type FooterMandatoryLink = {
  label: string
  to: string | undefined
  href: string | undefined
  title?: string
}

interface FooterLogo extends Logo {
  href?: string
  alt?: string
}

// a titled column of the footer's top band (DSFR "méga-footer")
type FooterLinkList = {
  title: string
  links: FooterExternalLink[]
}

// a logo of the footer's partners band (DSFR "partenaires")
type FooterPartner = {
  name: string
  href: string
  logo: string
}

export type FooterConf = {
  logo?: FooterLogo
  phrase?: string
  external_links?: FooterExternalLink[]
  mandatory_links?: FooterMandatoryLink[]
  link_lists?: FooterLinkList[]
  partners?: {
    title?: string
    main?: FooterPartner
    sub?: FooterPartner[]
  }
}

export type SurveyConf = {
  display: boolean
  id: string // change it for a new survey, so that users who dismissed the previous one see it
  url: string
  delay?: number // seconds of browsing before opening the modal
  title: string
  content: string
  button_label: string
}

export type WebsiteConfig = {
  title: string
  rf_title: string
  survey?: SurveyConf
  seo?: {
    canonical_url?: string
    meta?: {
      keywords?: string
      description?: string
      robots?: string
    }
  }
  header: HeaderConf
  footer: FooterConf
}

// https://docs.sentry.io/platforms/javascript/guides/vue/configuration/options/
export type SentryConfig = {
  dsn: string // Mandatory to send errors to Sentry
  domain_url?: string // Mandatory to send sourcemaps to Sentry. This is not used in sentry options, it is only used in vite.config.mts to send sourcemaps to the correct domain.
  environment?: string
  tracePropagationTargets?: RegExp[]
  tracesSampleRate?: number // Enables performance monitoring (page loads, navigations, requests) when set
  replaysSessionSampleRate?: number
  replaysOnErrorSampleRate?: number
}

export type OrganizationsPageConf = {
  breadcrumb_title?: string
  labels?: {
    singular?: string
  }
  meta?: {
    title?: string
    description?: string
  }
}

export type OrganizationsConfig = {
  datasets?: string
  dataservices?: string
  bouquets?: string
  collections?: string
  page?: OrganizationsPageConf
}
