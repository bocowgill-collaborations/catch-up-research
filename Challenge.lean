/-
Copyright 2025 The Formal Conjectures Authors.

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    https://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
-/

module

public import Mathlib

@[expose] public section

/-!
# Two endpoint families in Catch-Up

Start with counters `1, ..., N`. The first player opens with `1`. The second
player answers by taking `b`, which ends that turn. The first player now
trails by `b - 1`. With optimal play, that player can avoid a loss for
`b = N - 3` when `N ≥ 15`, and for `b = N - 4` when `N ≥ 23`.

The game was introduced by Isaksen, Ismail, Brams, and Nealen (2015).
The score-based evaluator comes from the Formal Conjectures Catch-Up model.
-/

namespace CatchUp

/-- The possible outcomes of a Catch-Up game. -/
inductive Outcome
  | win
  | loss
  | draw
deriving DecidableEq, Repr

/-- Negates an outcome, swapping win and loss. Used when switching player perspectives. -/
def Outcome.neg : Outcome → Outcome
  | win => loss
  | loss => win
  | draw => draw

/--
Computes the best outcome for the current player from a list of possible outcomes.
Win > Draw > Loss.
-/
def Outcome.best (os : List Outcome) : Outcome :=
  os.foldl (fun
    | .win,  _     => .win
    | _,     .win  => .win
    | .draw, _     => .draw
    | _,     .draw => .draw
    | _,     _     => .loss) .loss

/--
`valueAux remaining s_me s_opp isFirstMove` evaluates the position where:
* `remaining` is the set `S'` of numbers not yet taken.
* `s_me` is the current score of the player who is about to act (the “current player”).
* `s_opp` is the opponent’s current score.
* `isFirstMove` indicates whether we are in the special very first move of the whole game,
  where the rules force exactly one pick and then the turn passes.
The result is the game-theoretic value from the current player’s point of view:
`.win` / `.loss` / `.draw`, assuming optimal play from both sides.
We model a single *turn* (which may consist of several picks `$x_1,...,x_k$`) by recursion:
the current player chooses one number `x`; if they are still strictly behind after taking it, they must
continue the same turn (so the recursive call keeps the same “current player”);
once they catch up (score ≥ opponent), the turn ends and we swap players.
-/
noncomputable def valueAux (remaining : Finset ℕ) (s_me s_opp : ℕ) (isFirstMove : Bool) : Outcome :=
  if remaining = ∅ then
    if s_me > s_opp then
      .win
    else if s_opp > s_me then
      .loss
    else
      .draw
  else
    if s_me + remaining.sum (fun x => x) < s_opp then
      .loss
    else
      let moves := remaining.attach.toList
      let outcomes := moves.map (fun ⟨x, _⟩ =>
        let s_me' := s_me + x
        let remaining' := remaining.erase x
        if isFirstMove then
          (valueAux remaining' s_opp s_me' false).neg
        else
          if s_me' ≥ s_opp then
            (valueAux remaining' s_opp s_me' false).neg
          else
            valueAux remaining' s_me' s_opp false
      )
      .best outcomes
termination_by remaining.card
decreasing_by
  all_goals
    simpa [remaining'] using Finset.card_erase_lt_of_mem ‹_›

/-- With at least 15 counters, the opener can avoid a loss after taking `1`
and receiving the reply `N - 3`. -/
theorem fourth_from_top_nonloss (N : ℕ) (hN : 15 ≤ N) :
    valueAux (((Finset.Icc 1 N).erase 1).erase (N - 3)) 0
      (N - 3 - 1) false ≠ .loss := by
  sorry

/-- With at least 23 counters, the opener can avoid a loss after taking `1`
and receiving the reply `N - 4`. -/
theorem fifth_from_top_nonloss (N : ℕ) (hN : 23 ≤ N) :
    valueAux (((Finset.Icc 1 N).erase 1).erase (N - 4)) 0
      (N - 4 - 1) false ≠ .loss := by
  sorry

end CatchUp
