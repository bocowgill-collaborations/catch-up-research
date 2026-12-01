/-
Copyright 2026 Bo Cowgill.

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

public import CatchUp.LowerRayFourthEndpoint
public import CatchUp.LowerRayFifthEndpoint

public section

namespace CatchUp

private theorem pair_deletion_value_eq (N b : ℕ) :
    (pairDeletionPosition N 1 b).value =
      valueAux (((Finset.Icc 1 N).erase 1).erase b) 0 (b - 1) false := by
  simpa [pairDeletionPosition] using
    Position.value_eq_value_aux (((Finset.Icc 1 N).erase 1).erase b) 0 (b - 1)
      (Nat.zero_le _)

/-- With at least 15 counters, the opener can avoid a loss after taking `1`
and receiving the reply `N - 3`. -/
theorem fourth_from_top_nonloss (N : ℕ) (hN : 15 ≤ N) :
    valueAux (((Finset.Icc 1 N).erase 1).erase (N - 3)) 0
      (N - 3 - 1) false ≠ .loss := by
  rw [← pair_deletion_value_eq]
  exact pair_deletion_position_fourth_from_top_value_ne_loss_of_fifteen_le N hN

/-- With at least 23 counters, the opener can avoid a loss after taking `1`
and receiving the reply `N - 4`. -/
theorem fifth_from_top_nonloss (N : ℕ) (hN : 23 ≤ N) :
    valueAux (((Finset.Icc 1 N).erase 1).erase (N - 4)) 0
      (N - 4 - 1) false ≠ .loss := by
  rw [← pair_deletion_value_eq]
  exact pair_deletion_position_fifth_from_top_value_ne_loss N hN

end CatchUp
