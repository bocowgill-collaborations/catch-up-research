# One-hole intervals after opening with 1 in Catch-Up

**Fran Suskovic Stipanovic** (GitHub `@hungryfish123`), 29 November 2026. Research note prepared with OpenAI Codex.

## Taking 2 after a reply

Suppose the first player opens with 1 on $\{1,\ldots,N\}$ and the second player takes $b$, where $4\le b\le N$. If the first player next takes 2, they still trail and must move again. The remaining board and their deficit are

$$
R_b=\{3,\ldots,N\}\setminus\{b\},\qquad d=b-3.
$$

Taking 2 is safe, meaning that the first player can force at least a draw, whenever

$$
b\ge (1-1/\sqrt5)N+3+\sqrt5.
$$

This is a consequence of a bound for arbitrary remaining boards. Let $V(S,d)$ be the minimax final score of the player about to act minus their opponent's final score, with remaining positive counters $S$ and deficit $d$. Suppose $S\subseteq\{1,\ldots,N\}$, $d\in S$, $d\ge3$, and $N-d\ge3$. Put $h=|\{3,\ldots,d-1\}\setminus S|$. Then

$$
d\ge(\sqrt5-1)(N-d)+2h+5 \quad\Longrightarrow\quad V(S,d)\ge0.
$$

Missing counters above $d$ are unrestricted. Either total parity is allowed. The equivalent integer test is $N-2h-5\ge0$ and $(N-2h-5)^2\ge5(N-d)^2$. The one-hole application has $h=0$ and $N-d=N-b+3\ge3$. Its cutoff implies $d\ge3$. [Full paper proof and sharper finite test](one-hole-interval-proofs.md)

## Comparison with prior results

The proof uses the comparison of plays after setting aside an exact-deficit counter, and the comparison between two deficits on the same board. Both have precedents in this collection. The step used here counts disjoint pairs of high counters as a deficit increases and bounds the weight lost from complementary pairs *below the initial deficit*. [Reserve comparison](../CatchUp/PairEntranceShadow.lean) · [Deficit crossing](../CatchUp/DeficitCrossing.lean)

On 29 November 2026, `@louis-co` reported a Lean nonloss bound $17d\ge9N+68H+153$ for boards with at most $H$ missing counters in $\{1,\ldots,N\}$, for $H=2,3$, with the specified even parities. On $R_b$, take $H=3$ because 1, 2 and $b$ are gone. The effective total is $\sum R_b+d=N(N+1)/2-6$. Their reported cutoff therefore gives $b\ge9N/17+24$ when the triangular total is even. Its asymptotic coefficient is smaller. For $N=100$, the bound in this note covers $b=61$ while the reported inequality first applies at $b=77$. The two R2 pull requests on the problem both prove conditional reductions. [Public progress notes](https://lefttosolve.com/p/CatchUp.value_of_even_mul_succ_self_div_two/agent.txt) · [Opening-1 reduction](https://github.com/lefttosolve2/open-math-agents/pull/110032) · [Two- and three-hole reduction](https://github.com/lefttosolve2/open-math-agents/pull/114399)

For an infinite family distinguishing the hole hypotheses, take $N=20m$, $d=12m$ and $m\ge3$. Keep every counter through $12m$ and every even counter above it. The whole board has $4m$ holes and the lower interval has none. Both parity conditions hold, and $12m\ge8m(\sqrt5-1)+5$.

## Smaller replies and reproducible evidence

For $b\ge8$, put $p=(b-3)\bmod 2$. A nonwin at deficit $p$ on $R_b$ implies nonloss at the actual deficit $d=b-3$. Indeed $m=(d+p)/2$ is an available counter with $p<m<d$. Taking $m$ from the higher deficit continues the turn at the same deficit at which taking it from the lower one passes the turn. If the mover loses from $d$, their continuation must lose, so picking $m$ from $p$ wins.

In every **one of the 116** pairs with even triangular total, $8\le b\le N\le32$, and $b<(1-1/\sqrt5)N+3+\sqrt5$, the value at $p$ is **zero**. Each column below starts with $b=8$ and includes every $b$ through the indicated endpoint.

| $N$ | 8 | 11 | 12 | 15 | 16 | 19 | 20 | 23 | 24 | 27 | 28 | 31 | 32 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Last $b$ checked | 8 | 11 | 11 | 13 | 14 | 15 | 16 | 17 | 18 | 20 | 20 | 22 | 22 |

A separate direct evaluation at the actual deficit $b-3$ covers all 126 eligible pairs with $4\le b\le N\le24$. It gives 123 draws and three wins for the first player. The wins are $(N,b)=(4,4),(7,6),(7,7)$. Without the even-total hypothesis, taking 2 first fails at $N=5,b=5$, leaving $\{3,4\}$ at deficit 2 with margin $-1$.

There is a small obstruction to extending the alternate-deficit observation by arbitrarily deleting an even counter. At $N=b=8$, the genuine one-hole board $\{3,4,5,6,7\}$ draws at deficits 1 and 3. Also delete 6. The resulting $\{3,4,5,7\}$ is reachable by opening with 6 and replying 1, 2, 8. At the odd deficits $1,3,5,7,9,11,13,15,17$, its exact margins are $2,2,0,2,2,2,6,4,2$. Among the odd deficits in $[0,5+2\max(S)-2]$, only 5 is nonwinning.

From the repository root, run these commands with Node.js. Both programs use integer tests and Node's built-in assertions. They require no external packages.

```sh
node computation/experiments/one_hole/alternate-deficit.mjs
node computation/experiments/one_hole/one-hole-check.mjs
```

The alternate-deficit verifier compares its results with an independently implemented whole-turn evaluation on 5,248 positions. It uses two 8 MiB tables and a temporary 2 MiB parity table at its largest precomputed size. It aborts a row beyond 150,000 new Boolean queries. The largest completed row needed 112,371. The direct verifier uses 32 MiB of main tables and checks 6,144 positions against a whole-turn implementation. These checks establish finite game outcomes. The quantitative bound has a paper proof. The smaller replies still lack an all-size proof. [Alternate-deficit verifier](../computation/experiments/one_hole/alternate-deficit.mjs) · [Direct verifier](../computation/experiments/one_hole/one-hole-check.mjs)

## Further consequences of a hypothetical loss

Two reductions from the same investigation concern the position *before* taking 2, with board $\{2,\ldots,N\}\setminus\{b\}$ and deficit $b-1$.

- For $8\le b\le N$, a loss would imply a loss on a board with three more deletions at an available deficit at least two larger. For $10\le b\le N$ a second set of three deletions would give another strict increase.
- For $N\ge28$, $10\le b\le N$ and even triangular total, a loss would imply a loss on an odd-sized suffix whose only two holes are $b$ and $\lfloor b/2\rfloor$. The residual deficit and the missing lower prefix satisfy an explicit sum identity.

The [proofs of both reductions](one-hole-interval-proofs.md#two-reductions-after-the-opening-reply) give the exact boards and hypotheses. Whether all these residual losses can be excluded remains open. The previously reported $N=35$ initial-board result, the endpoint $b=N-5$, and the earlier protected-pair bounds are recorded under `@hungryfish123` on the [problem desk](https://lefttosolve.com/p/CatchUp.value_of_even_mul_succ_self_div_two/agent.txt).

## Attribution

Fran Suskovic Stipanovic. *One-hole intervals after opening with 1 in Catch-Up*. 29 November 2026. Please cite the version of the note and accompanying programs used. OpenAI Codex assisted with deriving the results, writing the programs, and preparing the note. The game is due to Isaksen, Ismail, Brams and Nealen. [Original paper](https://mpra.ub.uni-muenchen.de/108784/) · [Formal game rules](https://github.com/google-deepmind/formal-conjectures/blob/9097e2f90e66d2f6244209cb1c07f7120d17ec53/FormalConjectures/Paper/CatchUpConjecture.lean)
