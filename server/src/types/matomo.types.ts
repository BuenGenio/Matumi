export interface MatomoSite {
  idsite: string;
  name: string;
  main_url: string;
  ts_created: string;
  ecommerce: string;
  sitesearch: string;
  timezone: string;
  currency: string;
  type: string;
  group: string;
  excluded_ips?: string;
  excluded_parameters?: string;
  excluded_user_agents?: string;
}

export interface MatomoVisitsSummary {
  nb_uniq_visitors: number;
  nb_users: number;
  nb_visits: number;
  nb_actions: number;
  nb_visits_converted: number;
  bounce_count: number;
  sum_visit_length: number;
  max_actions: number;
  bounce_rate: string;
  nb_actions_per_visit: number;
  avg_time_on_site: number;
}

export interface MatomoPageUrl {
  label: string;
  nb_visits: number;
  nb_hits: number;
  sum_time_spent: number;
  nb_uniq_visitors?: number;
  bounce_rate: string;
  exit_rate: string;
  avg_time_on_page: string;
  url: string;
}

export interface MatomoReferrerType {
  label: string;
  nb_visits: number;
  nb_actions: number;
  nb_uniq_visitors?: number;
}

export interface MatomoCountry {
  label: string;
  nb_visits: number;
  nb_actions: number;
  nb_uniq_visitors?: number;
  code: string;
  logo: string;
}

export interface MatomoDevice {
  label: string;
  nb_visits: number;
  nb_uniq_visitors?: number;
}

export interface MatomoBrowser {
  label: string;
  nb_visits: number;
  nb_uniq_visitors?: number;
  logo: string;
}

export interface MatomoLanguage {
  label: string;
  nb_visits: number;
  nb_uniq_visitors?: number;
}

export interface MatomoLiveCounter {
  visits: number;
  actions: number;
  visitors: number;
  visitsConverted: number;
}

export interface MatomoVisitorDetail {
  idVisit: string;
  idSite: string;
  visitIp: string;
  visitorId: string;
  fingerprint: string;
  actionDetails: MatomoActionDetail[];
  goalConversions: number;
  siteCurrency: string;
  siteCurrencySymbol: string;
  serverDate: string;
  visitServerHour: string;
  lastActionTimestamp: number;
  lastActionDateTime: string;
  siteName: string;
  serverTimestamp: number;
  firstActionTimestamp: number;
  totalVisitDuration: string;
  totalVisitDurationPretty: string;
  totalActions: number;
  totalInteractions: number;
  totalEvents: number;
  totalOutlinks: number;
  totalDownloads: number;
  totalSearches: number;
  totalPageViews: number;
  totalUniquePageViews: number;
  visitDuration: string;
  visitDurationPretty: string;
  referrerType: string;
  referrerTypeName: string;
  referrerName: string;
  referrerKeyword: string;
  referrerUrl: string;
  referrerSearchEngineUrl: string;
  referrerSearchEngineIcon: string;
  operatingSystem: string;
  operatingSystemName: string;
  operatingSystemIcon: string;
  operatingSystemCode: string;
  browserFamily: string;
  browserFamilyDescription: string;
  browser: string;
  browserName: string;
  browserIcon: string;
  browserCode: string;
  deviceType: string;
  deviceTypeIcon: string;
  deviceBrand: string;
  deviceModel: string;
  resolution: string;
  country: string;
  countryCode: string;
  countryFlag: string;
  region: string;
  regionCode: string;
  city: string;
  location: string;
  latitude: string;
  longitude: string;
  language: string;
  languageCode: string;
  userId: string | null;
}

export interface MatomoActionDetail {
  type: string;
  url: string;
  pageTitle: string;
  pageIdAction: string;
  idpageview: string;
  serverTimePretty: string;
  pageId: string;
  timeSpent: string;
  timeSpentPretty: string;
  pageviewPosition: string;
  title: string;
  subtitle: string;
  icon: string;
  iconSVG: string;
  timestamp: number;
}

export interface MatomoTransitionRow {
  label?: string;
  url?: string;
  pageTitle?: string;
  referrals?: number;
  nb_actions?: number;
}

export interface MatomoTransitionsReport {
  date?: string;
  pageMetrics?: {
    pageviews?: number;
    exits?: number;
    loops?: number;
  };
  previousPages?: MatomoTransitionRow[];
  previousSiteSearches?: MatomoTransitionRow[];
  followingPages?: MatomoTransitionRow[];
  followingSiteSearches?: MatomoTransitionRow[];
  outlinks?: MatomoTransitionRow[];
  downloads?: MatomoTransitionRow[];
}

export interface MatomoVisitorProfile {
  visitorId?: string;
  hasMoreVisits?: boolean;
  previousVisitorId?: string | false;
  nextVisitorId?: string | false;
  lastVisits?: MatomoVisitorDetail[];
}

export interface MatomoUser {
  login: string;
  email: string;
  superuser_access: boolean;
  date_registered: string;
}

export interface MatomoError {
  result: 'error';
  message: string;
}
