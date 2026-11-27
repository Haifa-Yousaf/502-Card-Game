# 502 – Rule set implemented (2 players: Hamna vs Bot 1)

**Sources.** The strategy article "502 Strategy: How to Win More Rounds" (Ali Hamza, SuitSaga Arena),
supplied with the assignment, defines the special cards and the scoring idea. Where the article is
silent (deck size, hand size, how penalties are answered, exact point values) the gaps were filled
from a public Expo/React Native adaptation of the same SuitSaga game
(github.com/muhammadammar123/suit-sprint-502), which lists the rules and point values it implements.
Items marked **[ASSUMED]** are not stated in either source – confirm them against your course material.

## Goal
502 is a *penalty-point* game. Points are bad. Each round, cards left in your hand are added to your
score. A player who reaches **502 or more** after a round is eliminated, unless they won that round.
The last player not eliminated wins the match.

## Setup (every round)
- Standard 52-card deck, no jokers. 7 cards each. One neutral opening card is turned up
  (a 2, 8, Jack, Ace or 7♥ is never used as the opening card **[ASSUMED]**).
- Round 1 is started by Hamna. Later rounds are started by the previous round's winner.

## A normal turn
Play one card that matches the top card by **suit** (the active suit) or **rank**, **or** draw one card
and end the turn. Drawing is always allowed, even when you have a playable card. A drawn card cannot be
played in the same turn **[ASSUMED]**. When the draw pile runs out, every discard except the top card is
reshuffled into a new draw pile.

## Special cards
| Card | Effect |
|---|---|
| **Jack** | Wild – can be played on anything. The player names the new active suit. |
| **7♥** | Wild – can be played on anything. Ends the round immediately and you win it, but the cards still in your hand are added to your score. |
| **2** | Next player must draw **2**. They can answer with any 2, which stacks (+2 each) and passes the total on. |
| **A♠** | Next player must draw **5**. They can answer with any *other* Ace, which passes the same 5 on (it does not grow). |
| **8** | Skips the next player. In a 2-player game that means you play again. The skipped player may answer with another 8, which passes the skip back. |

While a penalty or skip is pending, **only its response card can be played**; otherwise the player
accepts it (draws the whole penalty, or takes the skip). After taking a penalty the turn ends **[ASSUMED]**.
Playing a 2 or A♠ on a legal matching card follows the normal matching rule.

## Going out
When a player plays their last card the round ends. If that last card is a **2 or A♠**, the next player
must first draw the penalty (no chance to answer) and those cards count in their score. Passing a penalty
with another Ace as your last card carries no forced draw **[ASSUMED]**.

## Card values (added to the score of whoever holds them when the round ends)
| Card | Points |
|---|---|
| 7♥, A♠ | 100 |
| 2, 8, Jack | 30 |
| Other Aces | 20 |
| 10, Queen, King | 10 |
| 3, 4, 5, 6, 7 (non-♥), 9 | 5 |

## End of round / match
1. Both players add the value of the cards left in hand to their score (the player who went out adds 0;
   a 7♥ winner adds whatever they still hold).
2. Any player with 502+ is eliminated, except the round winner.
3. If only one player is left, they win the match (Hamna wins when Bot 1 is eliminated and vice versa).
   Otherwise a new round starts.
