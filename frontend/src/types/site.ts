export interface Site {
  id: number;
  name: string;
  url: string;
  created: string;
  timezone: string;
  currency: string;
  type: string;
  excludedIps: string;
  excludedQueryParameters: string;
  excludedUserAgents: string;
  siteSearch: boolean;
  ecommerce: boolean;
}

export interface CreateSitePayload {
  siteName: string;
  urls?: string;
  timezone?: string;
  currency?: string;
  ecommerce?: boolean;
  siteSearch?: boolean;
  excludedIps?: string;
  excludedQueryParameters?: string;
  excludedUserAgents?: string;
}

export interface UpdateSitePayload {
  siteName?: string;
  urls?: string;
  timezone?: string;
  currency?: string;
  ecommerce?: boolean;
  siteSearch?: boolean;
  excludedIps?: string;
  excludedQueryParameters?: string;
  excludedUserAgents?: string;
}

export interface TrackingCode {
  javascript: string;
  image: string;
}
