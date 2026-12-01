# Two nonloss theorems for near-largest replies in Catch-Up

Catch-Up is a two-player game in which players take counters from a common
pool and add their values to their scores. The opening turn is one pick.
A later turn continues until the player catches up or passes their opponent.
When catching up is impossible, the player takes the remaining counters and
loses. Equal final scores give a draw.

Start with the counters from 1 through $N$. The first player takes 1. The
second player takes $b$ in reply and ends the turn by taking the lead. The
first player is then behind by $b-1$ and can force a win or a draw in
either of the following cases.

| Reply | Range | Lean declaration |
| --- | --- | --- |
| Fourth-largest, $b=N-3$ | $N\ge15$ | `CatchUp.fourth_from_top_nonloss` |
| Fifth-largest, $b=N-4$ | $N\ge23$ | `CatchUp.fifth_from_top_nonloss` |

The pair-deletion approach to the interval Catch-Up conjecture requires
nonloss for the first player across an entire family of replies. These
theorems settle two of those families uniformly in $N$. The full interval draw
conjecture remains open.

The proofs reduce an assumed loss to a residual game with a three- or
four-counter upper tail. An exact-sum exchange forces a winning opening
above the largest counter in a chosen block. The symbolic case proofs use
these exchanges to exclude every possible forced opening. One boundary case
in the fourth-largest proof uses a specific legal completed turn. The two
headline proofs use symbolic arguments over the stated ranges.

[Challenge.lean](Challenge.lean) contains the score-based game evaluator and
both theorem statements. [Solution.lean](Solution.lean) connects it to the
deficit-based evaluator and the ported proofs. The substantive development
is included under [CatchUp](CatchUp). The source notes and provenance refer to
the immutable [Lean 4.27 development](https://github.com/bocowgill-collaborations/catch-up-research/tree/b0853b4e71d240ed539855cbaf91da7855a4685f).

Build the solution with `lake --wfail build Solution` on Lean 4.35.0. The
independent challenge builds with `lake build Challenge` and has two
deliberate statement placeholders. With Lean Comparator installed, run
`lake comparator --config comparator.json` in a supported sandbox environment.
The submitted targets use the standard axioms `propext`,
`Quot.sound`, and `Classical.choice`.

See [formalization.yaml](formalization.yaml) for authorship and AI assistance.
Code is available under [Apache 2.0](LICENSE).
