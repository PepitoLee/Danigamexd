
import { Genre, ArtStyle } from './types';

export const GAME_TITLE = "Las Aventuras de Daniela";
export const CHARACTER_NAME = "Daniela";
export const MIN_STORY_LENGTH = 10;

export const GENRES = [
  { id: Genre.Terror, name: 'Terror Psicológico', font: 'font-creepster' },
  { id: Genre.Horror, name: 'Horror Cósmico', font: 'font-creepster' },
  { id: Genre.Investigacion, name: 'Investigación de Homicidios', font: 'font-cinzel' },
];

export const ART_STYLES = [
  { id: ArtStyle.Cartoon, name: 'Cartoon' },
  { id: ArtStyle.Realistic, name: 'Realista' },
  { id: ArtStyle.Anime, name: 'Animación Japonesa' },
  { id: ArtStyle.PixelArt, name: 'Pixel Art (16-bit)' },
];

export const LOADING_MESSAGES = [
  "Consultando a los antiguos...",
  "Pintando pesadillas en el lienzo digital...",
  "Tejiendo los hilos del destino...",
  "Despertando horrores innombrables...",
  "Buscando pistas en la oscuridad...",
  "Generando el siguiente capítulo de tu historia...",
];
