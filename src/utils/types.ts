export type location = {
  lat: number;
  lng: number;
};

export type post = {
  slug: string;
  countrySlug: string;
  title: string;
  subtitle: string;
  country: string;
  region: string;
  image: string;
  blurDataURL: string;
  youtubeId: string;
  /** YouTube publish date (ISO) and length (ISO 8601 duration), for structured data. */
  uploadDate?: string;
  duration?: string;
  isFeatured: boolean;
  location: location;
  zoom: number;
  content: string;
};

export type postMetaData = {
  title: string;
  subtitle: string;
  country: string;
  region: string;
  image: string;
  blurDataURL: string;
  youtubeId: string;
  /** YouTube publish date (ISO) and length (ISO 8601 duration), for structured data. */
  uploadDate?: string;
  duration?: string;
  isFeatured: boolean;
  location: location;
  zoom: number;
};

// Public shape sent to the browser: commenters' emails stay in the DB.
export type commentData = {
  _id: string;
  name: string;
  text: string;
  /** ISO date string. */
  date: string;
};


export type countryMetaData = {
  name: string;
  flag: string;
  flagBlurDataURL: string;
  image: string;
  blurDataURL: string;
};

export type country = {
  slug: string;
  name: string;
  flag: string;
  flagBlurDataURL: string;
  image: string;
  blurDataURL: string;
};
