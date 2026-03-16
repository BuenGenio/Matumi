export interface ApiResponse<T> {
  data: T;
  cached: boolean;
  timestamp: string;
}

export interface ApiError {
  error: string;
  code?: string;
  details?: string;
}

export interface AuthPayload {
  token: string;
  user: {
    login: string;
    email: string;
    isSuperUser: boolean;
  };
}

export interface JwtPayload {
  login: string;
  email: string;
  matomoToken: string;
  isSuperUser: boolean;
}

export interface AnalyticsSummary {
  visitors: number;
  uniqueVisitors: number;
  pageviews: number;
  bounceRate: string;
  avgVisitDuration: number;
  avgActionsPerVisit: number;
  conversions: number;
}

export interface PageData {
  path: string;
  title: string;
  visits: number;
  hits: number;
  bounceRate: string;
  avgTimeOnPage: string;
  uniqueVisitors: number;
}

export interface ReferrerData {
  source: string;
  visits: number;
  actions: number;
}

export interface CountryData {
  country: string;
  code: string;
  visits: number;
  uniqueVisitors: number;
}

export interface DeviceData {
  type: string;
  visits: number;
  percentage: number;
}

export interface BrowserData {
  name: string;
  visits: number;
}

export interface LanguageData {
  language: string;
  visits: number;
}

export interface LiveCounters {
  visits: number;
  actions: number;
  visitors: number;
  conversions: number;
}

export interface VisitorSummary {
  id: string;
  visitorId: string;
  ip: string;
  country: string;
  countryCode: string;
  city: string;
  browser: string;
  os: string;
  device: string;
  referrerType: string;
  referrerName: string;
  totalActions: number;
  totalPageViews: number;
  visitDuration: string;
  lastActionTime: string;
  userId: string | null;
}

export interface JourneyTransitionItem {
  label: string;
  url: string | null;
  referrers: number;
}

export interface JourneyTransitions {
  page: {
    mode: 'url' | 'title';
    value: string;
  };
  dateLabel: string;
  metrics: {
    pageviews: number;
    exits: number;
    loops: number;
    entriesFromPreviousPages: number;
    entriesFromSearch: number;
    transitionsToFollowingPages: number;
    transitionsToSearch: number;
    outlinks: number;
    downloads: number;
  };
  previousPages: JourneyTransitionItem[];
  previousSiteSearches: JourneyTransitionItem[];
  followingPages: JourneyTransitionItem[];
  followingSiteSearches: JourneyTransitionItem[];
  outlinks: JourneyTransitionItem[];
  downloads: JourneyTransitionItem[];
}

export interface JourneyAction {
  type: string;
  title: string;
  subtitle: string;
  url: string;
  timeSpent: string;
  timestamp: number;
}

export interface JourneyVisit {
  id: string;
  lastActionTime: string;
  visitDuration: string;
  totalActions: number;
  totalPageViews: number;
  country: string;
  browser: string;
  device: string;
  referrerType: string;
  actions: JourneyAction[];
}

export interface VisitorJourneyProfile {
  visitorId: string;
  hasMoreVisits: boolean;
  previousVisitorId: string | null;
  nextVisitorId: string | null;
  visits: JourneyVisit[];
}
