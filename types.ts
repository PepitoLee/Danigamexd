
export enum GameState {
  MainMenu = 'MainMenu',
  Loading = 'Loading',
  Playing = 'Playing',
  End = 'End',
}

export enum Genre {
  Terror = 'Terror',
  Horror = 'Horror',
  Investigacion = 'Investigación',
}

export enum ArtStyle {
  Cartoon = 'Estilo cartoon',
  Realistic = 'Estilo realista',
  Anime = 'Estilo animación japonesa',
  PixelArt = 'Estilo Super Mario World de SNES',
}

export interface StorySegment {
  text: string;
  image: string; // base64 string
  audio: string; // base64 string
}

export interface StoryGenerationResponse {
  story_text: string;
  choices: string[];
  image_prompt: string;
}
