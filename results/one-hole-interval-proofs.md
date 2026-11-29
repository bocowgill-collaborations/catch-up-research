# Proofs for one-hole Catch-Up intervals

**Fran Suskovic Stipanovic**, 29 November 2026. Companion to [One-hole intervals after opening with 1 in Catch-Up](one-hole-intervals.md).

## Comparing plays from a loss

Use the mover's perspective throughout. Consider a losing position on a board $S$ with deficit $D\in S$. Taking $D$ ties the scores and gives the opponent a winning pick $w$ from $S\setminus\{D\}$. With $Q=S\setminus\{D,w\}$, the player to move on $(Q,w)$ loses. We must have $w>D$. If $w<D$, the original player could take $w$ and then $D$, passing precisely that loss to the opponent.

Alternatively, taking $w$ immediately from the original loss leaves the opponent winning on $Q\cup\{D\}$ at deficit $c=w-D$. Suppose $c\le D$, and consider one of the opponent's winning completed turns. Write $X$ for the counters before its final pick $f$ and $s$ for their sum. The rules give $s<c$, so $D$ cannot occur in $X$.

If $f\ne D$, put $t=s+f$. Replay $X,f$ on the losing board $(Q,w)$. If $t<w$, this continues the turn at a loss with deficit $w-t$. In the actual game the first player, now at $t-c<D$, can take $D$ and pass that loss to the opponent. If $t>w$, the replay passes the turn and the new mover wins at $t-w$. In the actual game the first player at $t-c>D$ can take $D$ and continue at this winning position. Both cases contradict the choice of a winning completed turn. Thus $t=w$, and $f=w-s>D$. Also $f<w$, since $w\notin Q$. Replaying just $X$ on $(Q,w)$ leaves a loss at the larger deficit $f$, with $f$ still available. The board has lost $D,w$ and $X$.

If $f=D$, set $q=c-s$, so $1\le q\le c$. The actual move leaves the first player losing at $D-q$ on $Q\setminus X$. Replaying $X$ on $(Q,w)$ leaves its mover losing at $D+q$ on exactly that board. A surviving pair $j,D-j$, with distinct counters and $j<D-q$, rules this out. Playing $j$ then $D-j$ from $D-q$ passes the turn at deficit $q$. From $D+q$ the same picks continue at $q$. A loss at both starting deficits would require opposite outcomes at that identical endpoint.

An under-deficit replay also works if catching up is already impossible. Removing weight smaller than the deficit leaves both sides of the remaining-weight inequality reduced by the same amount, hence leaves a loss. The empty-board and exact-tie cases follow the original game's terminal and turn rules. [Reserve comparison](../CatchUp/PairEntranceShadow.lean) · [Legal midpoint turns](../CatchUp/DeficitCrossing.lean)

## Counting the surviving pairs

Write $d$ for the initial deficit, $k=N-d$, and $h=|[3,d-1]\setminus S|$. Suppose $d\in S$, $d\ge3$, $k\ge3$ and $d\ge k$. Follow the increasing deficit $f$ whenever the winning turn avoids $D$. The deficit rises strictly and is at most $N$. A loss at $D=N$ is impossible because it would require $w>N$. A hypothetical initial loss must therefore eventually reach the case $f=D$.

At that last stage put $D=d+g$, with $0\le g<k$. At every earlier stage the preparation $X$ weighed $s=w-f<c\le k\le d$. Only preparations have removed counters below the *initial* deficit $d$. For $i$ earlier stages the $2i$ endpoints $w,f$ are distinct integers in $[d+1,N]$. Each $w$ is deleted, and a retained $f$ becomes the next deficit, strictly below every later upper endpoint. Consequently
$$
i\le I:=\min(g,\lfloor k/2\rfloor),\qquad
\sum_{\mathrm{earlier}}s=\sum(w-f)\le i(k-i)\le I(k-I).
$$
The middle bound is the sum of the $i$ largest labels in a $k$-term interval minus the sum of its $i$ smallest. The terminal preparation weighs at most $k-g-1$.

Define
$$
L=\max(3,g+1),\quad U=\min(\lfloor(D-1)/2\rfloor,\,2D-N-1),
\quad U'=U-h,\quad a=\max(L,\lfloor k/2\rfloor+1).
$$
For $L\le j\le U$, the pairs $j,D-j$ are disjoint and consist of two distinct counters in $[3,d-1]$. Indeed $j\ge g+1$ gives $D-j\le d-1$. The terminal $q$ is at most $N-D$, so $j\le 2D-N-1<D-q$. At most $h$ pairs were missing initially. Each initially intact pair must have been hit by a preparation, or the comparison at $D-q,D+q$ would rule out the loss.

This gives two independent sufficient tests. A sum over an empty interval is zero.

1. The weight needed is at least $\sum_{j=L}^{U'}j$. A loss is impossible if this exceeds $I(k-I)+k-g-1$.
2. Now use only pairs with $j\ge a$. A preparation can hit at most one because $2a>k$. The terminal preparation covers at most one, so at least $n=U'-a$ earlier preparations must hit distinct pairs. If $n\ge1$, this requires $n\le I$. Those $n$ preparations have combined weight at least $n(a+U'-1)/2$, the sum of the $n$ smallest possible labels. Applying the same upper-endpoint estimate to these $n$ stages gives an upper bound of $n(k-n)$. Hence a loss requires $3U'-a\le2k+1$.

If at least one test excludes a loss for each integer $0\le g<k$, the original mover is nonlosing. On the one-hole board with $d=b-3$, these finite inequalities suffice at $(N,b)=(100,60),(200,115),(1000,557)$.

## The closed bound

Let $z=\sqrt5$, $t=z-1$, and $p=z-2$. Assume $d\ge tk+2h+5$. This implies $d\ge k$. First suppose $g\le k/2$, so $I=g$. Put $r_1=(tk+g)/2$, $r_2=pk+2g$, and $E_i=(r_i^2-g^2)/2-g(k-g)$. Expanding gives

$$
8E_1=(tk-zg)^2,\qquad 2E_2=(pk-zg)^2.
$$

When the first expression defining $U$ is smaller, rounding gives $U'\ge r_1+3/2$. When the second is smaller, $U'\ge r_2+4$. In each case write $r$ for the corresponding $r_i$ and $v$ for its additive constant. The weight of the intact smaller labels is at least $(U'(U'+1)-g(g+1))/2-3$. The subtraction allows for the omitted labels 1 and 2. Subtract the upper budget $g(k-g)+k-g-1$. The difference is at least

$$
E_i+(v+1/2)r+g/2+(v^2+v)/2-k-2.
$$

In the first case this is at least $pk+3g/2-1/8>0$, since $k\ge3$. In the second it is at least $((9/2)p-1)k+19g/2+8>0$, because $9\sqrt5>20$. Thus the first test suffices.

For $g\ge k/2$, the first expression defining $U$ is the smaller one, since $d+3g\ge2k+1$. Here $a=g+1$, and $U'\ge r_1+3/2$ gives $U'-a>0$. Hence $n\ge1$. Moreover
$$
3U'-a\ge (3tk+g)/2+7/2>2k+1
$$
since $3t+1/2>4$. This contradicts the requirement in the second test. The bound follows for every permitted $g$.

## Two reductions after the opening reply

These concern a hypothetical loss on $S_0=[2,N]\setminus\{b\}$ at deficit $d=b-1$, before taking 2.

**Two successive increases.** Suppose $b\ge8$. Use the first comparison above, with witness $w=d+c$. If $c\le3$, the pair $3,d-3$ survives every preparation of weight less than $c$ and excludes $f=d$, since $3<d-c$. Thus a winning turn avoiding $d$ must have $f>d$ and preparation weight $w-f\ge2$, as the smallest counter is 2 and the preparation is nonempty. Then $d<f\le d+1$, forcing $f=b$, the missing counter. Hence $c\ge4$. From the loss on $Q=S_0\setminus\{d,w\}$ at $w$, take 2. The new loss has deficit $D=w-2\ge d+2$ with $D$ still present. Exactly $d,w,2$ have been deleted from $S_0$.

If $b\ge10$, then $D\ge11$. Apply the first comparison to this new loss and write $w'=D+c'$ for its witness. If $c'\le3$, select $u\in\{3,4,5\}$ so that $D-u$ avoids both $d$ and $d+1$. There are three choices and only two exclusions. The two counters $u,D-u$ are distinct, survive every preparation of weight below $c'$, and have $u<D-c'$. They again exclude a turn ending with the reserve. A turn avoiding it needs $D<f'<w'$ and $w'-f'\ge3$ since the remaining minimum is 3. These inequalities contradict $c'\le3$, so $c'\ge4$.

Put $v=4$ if $c'=5$, and $v=3$ otherwise. From the losing comparison board formed by removing $D,w'$, take $v$. The new deficit $w'-v$ exceeds $D$ and differs from the old deleted counter $w=D+2$. The other old holes are at or below $D$. Thus $w'-v$ is present on another loss after exactly three further deletions. These two increases do not establish that arbitrarily many increases are possible.

**An odd suffix with two prescribed holes.** Now suppose $N\ge28$, $10\le b\le N$, and $N(N+1)/2$ is even. From the loss on $S_0$, take $x=\lfloor b/2\rfloor$ while still behind. The mover loses at $g=b-1-x\in\{x-1,x\}$ on $[2,N]\setminus\{b,x\}$. Let $r$ be the least integer for which $\sum_{j=2}^{r}j\ge g$. We have $3\le r<x$ since $x\ge5$ and $\sum_{j=2}^{x-1}j\ge x$. Also $3r+1\le N$. Indeed $s=\lfloor(N-1)/3\rfloor\ge9$ has $\sum_{j=2}^{s}j\ge(3s+3)/2\ge N/2\ge g$.

Take the prefix $2,\ldots,r-1$. It weighs strictly less than $g$ and leaves a loss at some $e_0$ with $1\le e_0\le r$. If the remaining board has odd cardinality, put $a=r$, $e=e_0$. Otherwise stop one pick earlier, keeping $r-1$, and put $a=r-1$, $e=e_0+r-1$. In either case $R=[a,N]\setminus\{x,b\}$ is an odd-sized loss, $2\le a<x$, $3a+1\le N$, and

$$
e+\sum_{j=2}^{a-1}j=b-1-x,\qquad
0<e\le a+(|R|-1)/2,\qquad \sum R+e\equiv0\pmod2 .
$$

For the bound on $e$, the first choice gives $e\le a$. In the second, $e\le2a+1$ and $|R|=N-a-1\ge2a+3$ because $N\ge3r+1$. The effective total immediately after taking $x$ is $N(N+1)/2-2-2x$. Each further pick below the deficit decreases it by twice the pick. Both prescribed holes are strictly above $a$.
