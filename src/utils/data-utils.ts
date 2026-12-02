import 'server-only';

import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { postMetaData, countryMetaData, post } from './types';

// Every path is written as path.join(process.cwd(), 'src', 'data', …) inline so Turbopack can
// see the reads stay inside src/data; otherwise it traces (and deploys) the whole project.
// Country/site slugs come from the URL: pages must check countryExists/siteExists first,
// so a slug like "../.." never reaches a path.

const lang = (locale: string) => (locale === 'es' ? 'es' : 'en');
const stripMd = (fileName: string) => fileName.replace(/\.md$/, '');

export function getCountryFileNames(locale: string) {
  return fs.readdirSync(path.join(process.cwd(), 'src', 'data', 'countries-data', lang(locale)));
}

export function getCountryFileData(fileIdentifier: string, locale: string) {
  const countrySlug = stripMd(fileIdentifier);
  const fileContent = fs.readFileSync(
    path.join(process.cwd(), 'src', 'data', 'countries-data', lang(locale), `${countrySlug}.md`),
    'utf-8'
  );
  const { data, content } = matter(fileContent);
  return { slug: countrySlug, ...(data as countryMetaData), content };
}

export function getAllCountriesData(locale: string) {
  return getCountryFileNames(locale).map((fileName) => getCountryFileData(fileName, locale));
}

export function getFileNamesPerCountry(country: string, locale: string) {
  return fs.readdirSync(path.join(process.cwd(), 'src', 'data', 'destination-data', lang(locale), country));
}

export function getFileData(country: string, locale: string, fileIdentifier: string) {
  const fileSlug = stripMd(fileIdentifier);
  const fileContent = fs.readFileSync(
    path.join(process.cwd(), 'src', 'data', 'destination-data', lang(locale), country, `${fileSlug}.md`),
    'utf-8'
  );
  const { data, content } = matter(fileContent);
  return { slug: fileSlug, countrySlug: country, ...(data as postMetaData), content };
}

export function getDestinationsPerCountry(country: string, locale: string) {
  return getFileNamesPerCountry(country, locale).map((file) => getFileData(country, locale, file));
}

export function getAllDestinations(locale: string): post[] {
  return getCountryFileNames(locale).flatMap((fileName) => getDestinationsPerCountry(stripMd(fileName), locale));
}

export function getFeaturedDestinations(locale: string) {
  return getAllDestinations(locale).filter((destination) => destination.isFeatured === true);
}

// URL params are user input: only accept slugs that exist on disk (unknown → 404).
export function countryExists(country: string, locale: string) {
  return getCountryFileNames(locale).some((fileName) => stripMd(fileName) === country);
}

export function siteExists(country: string, locale: string, site: string) {
  return (
    countryExists(country, locale) &&
    getFileNamesPerCountry(country, locale).some((fileName) => stripMd(fileName) === site)
  );
}

export function getAboutData(locale: string) {
  const fileContent = fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'about', `${lang(locale)}.md`), 'utf-8');
  const { data, content } = matter(fileContent);
  return { greeting: String(data.greeting ?? ''), bio: content };
}

/** Number of episodes per country slug. */
export function getEpisodeCount(country: string, locale: string) {
  return getFileNamesPerCountry(country, locale).length;
}
