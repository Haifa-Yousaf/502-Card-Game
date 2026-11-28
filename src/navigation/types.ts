import type { GameState } from '../engine';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Profile: undefined;
  History: undefined;
  Rules: undefined;
  /** `resume` is a previously saved game; omit it to start a new one. */
  Game: { resume?: GameState } | undefined;
  Results: {
    playerScore: number;
    aiScore: number;
    won: boolean;
    rounds: number;
  };
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
