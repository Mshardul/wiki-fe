---
role: plan
created: 2026-12-27
last_updated: 2026-12-29
status: done
---

# Interview visualizer: pattern map

LeetCode 75 grouped by how each problem is solved. One home pattern per problem; "Also" names another way, not a second home. Accepted.

| Pattern | Variant | Problem | Also | Check this |
|---|---|---|---|---|
| Two pointers | Close in from both ends | [LC-345](https://leetcode.com/problems/reverse-vowels-of-a-string/) Reverse Vowels of a String |  |  |
| Two pointers | Close in from both ends | [LC-11](https://leetcode.com/problems/container-with-most-water/) Container With Most Water |  |  |
| Two pointers | Close in from both ends | [LC-1679](https://leetcode.com/problems/max-number-of-k-sum-pairs/) Max Number of K-Sum Pairs | Hash map |  |
| Two pointers | Slow writes, fast reads | [LC-283](https://leetcode.com/problems/move-zeroes/) Move Zeroes |  |  |
| Two pointers | Slow writes, fast reads | [LC-443](https://leetcode.com/problems/string-compression/) String Compression |  |  |
| Two pointers | Walk two sequences | [LC-1768](https://leetcode.com/problems/merge-strings-alternately/) Merge Strings Alternately |  |  |
| Two pointers | Walk two sequences | [LC-392](https://leetcode.com/problems/is-subsequence/) Is Subsequence | DP (many queries: binary search) |  |
| Two pointers | Reverse in pieces | [LC-151](https://leetcode.com/problems/reverse-words-in-a-string/) Reverse Words in a String | Split and join | often just split and join |
| Sliding window | Fixed size | [LC-643](https://leetcode.com/problems/maximum-average-subarray-i/) Maximum Average Subarray I |  |  |
| Sliding window | Fixed size | [LC-1456](https://leetcode.com/problems/maximum-number-of-vowels-in-a-substring-of-given-length/) Maximum Number of Vowels in a Substring of Given Length |  |  |
| Sliding window | Longest valid window | [LC-1004](https://leetcode.com/problems/max-consecutive-ones-iii/) Max Consecutive Ones III |  |  |
| Sliding window | Longest valid window | [LC-1493](https://leetcode.com/problems/longest-subarray-of-1s-after-deleting-one-element/) Longest Subarray of 1's After Deleting One Element |  |  |
| Prefix sum | Running total | [LC-1732](https://leetcode.com/problems/find-the-highest-altitude/) Find the Highest Altitude |  |  |
| Prefix sum | Running total | [LC-724](https://leetcode.com/problems/find-pivot-index/) Find Pivot Index |  |  |
| Prefix sum | Pass from each side | [LC-238](https://leetcode.com/problems/product-of-array-except-self/) Product of Array Except Self |  |  |
| One pass, keep best | Remember what matters so far | [LC-1431](https://leetcode.com/problems/kids-with-the-greatest-number-of-candies/) Kids With the Greatest Number of Candies |  |  |
| Math | Greatest common divisor | [LC-1071](https://leetcode.com/problems/greatest-common-divisor-of-strings/) Greatest Common Divisor of Strings |  | only question in Math |
| Hash map and set | Is it there | [LC-2215](https://leetcode.com/problems/find-the-difference-of-two-arrays/) Find the Difference of Two Arrays |  |  |
| Hash map and set | Count, then compare | [LC-1207](https://leetcode.com/problems/unique-number-of-occurrences/) Unique Number of Occurrences |  |  |
| Hash map and set | Count, then compare | [LC-1657](https://leetcode.com/problems/determine-if-two-strings-are-close/) Determine if Two Strings Are Close |  |  |
| Hash map and set | Count, then compare | [LC-2352](https://leetcode.com/problems/equal-row-and-column-pairs/) Equal Row and Column Pairs |  | counting rows as keys |
| Stack | Cancel with previous | [LC-2390](https://leetcode.com/problems/removing-stars-from-a-string/) Removing Stars From a String |  |  |
| Stack | Cancel with previous | [LC-735](https://leetcode.com/problems/asteroid-collision/) Asteroid Collision |  |  |
| Stack | Nested structure | [LC-394](https://leetcode.com/problems/decode-string/) Decode String | Recursion |  |
| Monotonic stack | Answer the popped day | [LC-739](https://leetcode.com/problems/daily-temperatures/) Daily Temperatures |  |  |
| Monotonic stack | Answer today from popped | [LC-901](https://leetcode.com/problems/online-stock-span/) Online Stock Span |  |  |
| Queue | Drop old from front | [LC-933](https://leetcode.com/problems/number-of-recent-calls/) Number of Recent Calls |  |  |
| Queue | Take turns | [LC-649](https://leetcode.com/problems/dota2-senate/) Dota2 Senate |  |  |
| Linked list | Fast and slow pointer | [LC-2095](https://leetcode.com/problems/delete-the-middle-node-of-a-linked-list/) Delete the Middle Node of a Linked List |  |  |
| Linked list | Fast and slow pointer | [LC-2130](https://leetcode.com/problems/maximum-twin-sum-of-a-linked-list/) Maximum Twin Sum of a Linked List |  |  |
| Linked list | Rewire links | [LC-206](https://leetcode.com/problems/reverse-linked-list/) Reverse Linked List |  |  |
| Linked list | Rewire links | [LC-328](https://leetcode.com/problems/odd-even-linked-list/) Odd Even Linked List |  |  |
| Tree DFS | Combine children's answers | [LC-104](https://leetcode.com/problems/maximum-depth-of-binary-tree/) Maximum Depth of Binary Tree |  |  |
| Tree DFS | Combine children's answers | [LC-872](https://leetcode.com/problems/leaf-similar-trees/) Leaf-Similar Trees |  |  |
| Tree DFS | Combine children's answers | [LC-236](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/) Lowest Common Ancestor of a Binary Tree |  |  |
| Tree DFS | Carry state down path | [LC-1448](https://leetcode.com/problems/count-good-nodes-in-binary-tree/) Count Good Nodes in Binary Tree |  |  |
| Tree DFS | Carry state down path | [LC-437](https://leetcode.com/problems/path-sum-iii/) Path Sum III | Prefix sum |  |
| Tree DFS | Carry state down path | [LC-1372](https://leetcode.com/problems/longest-zigzag-path-in-a-binary-tree/) Longest ZigZag Path in a Binary Tree |  |  |
| Tree BFS | Level by level | [LC-199](https://leetcode.com/problems/binary-tree-right-side-view/) Binary Tree Right Side View |  |  |
| Tree BFS | Level by level | [LC-1161](https://leetcode.com/problems/maximum-level-sum-of-a-binary-tree/) Maximum Level Sum of a Binary Tree |  |  |
| Binary search tree | Follow the ordering | [LC-700](https://leetcode.com/problems/search-in-a-binary-search-tree/) Search in a Binary Search Tree |  |  |
| Binary search tree | Follow the ordering | [LC-450](https://leetcode.com/problems/delete-node-in-a-bst/) Delete Node in a BST |  |  |
| Graph traversal | Visit what's connected | [LC-841](https://leetcode.com/problems/keys-and-rooms/) Keys and Rooms |  |  |
| Graph traversal | Visit what's connected | [LC-547](https://leetcode.com/problems/number-of-provinces/) Number of Provinces | Union find |  |
| Graph traversal | Edges with direction or weight | [LC-1466](https://leetcode.com/problems/reorder-routes-to-make-all-paths-lead-to-the-city-zero/) Reorder Routes to Make All Paths Lead to the City Zero |  |  |
| Graph traversal | Edges with direction or weight | [LC-399](https://leetcode.com/problems/evaluate-division/) Evaluate Division |  |  |
| Graph traversal | Shortest steps on grid | [LC-1926](https://leetcode.com/problems/nearest-exit-from-entrance-in-maze/) Nearest Exit from Entrance in Maze |  |  |
| Graph traversal | Shortest steps on grid | [LC-994](https://leetcode.com/problems/rotting-oranges/) Rotting Oranges |  |  |
| Heap | Keep the k best | [LC-215](https://leetcode.com/problems/kth-largest-element-in-an-array/) Kth Largest Element in an Array | Quickselect |  |
| Heap | Keep the k best | [LC-2542](https://leetcode.com/problems/maximum-subsequence-score/) Maximum Subsequence Score | Sorting first |  |
| Heap | Cheapest from two ends | [LC-2462](https://leetcode.com/problems/total-cost-to-hire-k-workers/) Total Cost to Hire K Workers |  |  |
| Heap | Smallest available | [LC-2336](https://leetcode.com/problems/smallest-number-in-infinite-set/) Smallest Number in Infinite Set |  |  |
| Binary search | On sorted values | [LC-374](https://leetcode.com/problems/guess-number-higher-or-lower/) Guess Number Higher or Lower |  |  |
| Binary search | On sorted values | [LC-2300](https://leetcode.com/problems/successful-pairs-of-spells-and-potions/) Successful Pairs of Spells and Potions |  |  |
| Binary search | Toward a peak | [LC-162](https://leetcode.com/problems/find-peak-element/) Find Peak Element |  |  |
| Binary search | On the answer | [LC-875](https://leetcode.com/problems/koko-eating-bananas/) Koko Eating Bananas |  |  |
| Greedy | Take it when allowed | [LC-605](https://leetcode.com/problems/can-place-flowers/) Can Place Flowers |  |  |
| Greedy | Keep the smallest so far | [LC-334](https://leetcode.com/problems/increasing-triplet-subsequence/) Increasing Triplet Subsequence |  |  |
| Greedy | Sort by end, keep what fits | [LC-435](https://leetcode.com/problems/non-overlapping-intervals/) Non-overlapping Intervals |  |  |
| Greedy | Sort by end, keep what fits | [LC-452](https://leetcode.com/problems/minimum-number-of-arrows-to-burst-balloons/) Minimum Number of Arrows to Burst Balloons |  |  |
| Backtracking | Choose, explore, undo | [LC-17](https://leetcode.com/problems/letter-combinations-of-a-phone-number/) Letter Combinations of a Phone Number |  |  |
| Backtracking | Choose, explore, undo | [LC-216](https://leetcode.com/problems/combination-sum-iii/) Combination Sum III |  |  |
| 1D DP | From last few answers | [LC-1137](https://leetcode.com/problems/n-th-tribonacci-number/) N-th Tribonacci Number |  |  |
| 1D DP | From last few answers | [LC-746](https://leetcode.com/problems/min-cost-climbing-stairs/) Min Cost Climbing Stairs |  |  |
| 1D DP | From last few answers | [LC-198](https://leetcode.com/problems/house-robber/) House Robber |  |  |
| 1D DP | From last few answers | [LC-790](https://leetcode.com/problems/domino-and-tromino-tiling/) Domino and Tromino Tiling |  |  |
| 2D DP | Two strings | [LC-1143](https://leetcode.com/problems/longest-common-subsequence/) Longest Common Subsequence |  |  |
| 2D DP | Two strings | [LC-72](https://leetcode.com/problems/edit-distance/) Edit Distance |  |  |
| 2D DP | Grid paths | [LC-62](https://leetcode.com/problems/unique-paths/) Unique Paths |  |  |
| 2D DP | Switching between states | [LC-714](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-transaction-fee/) Best Time to Buy and Sell Stock with Transaction Fee |  | could be 1D DP with two states |
| Bit manipulation | XOR cancels pairs | [LC-136](https://leetcode.com/problems/single-number/) Single Number |  |  |
| Bit manipulation | Work bit by bit | [LC-338](https://leetcode.com/problems/counting-bits/) Counting Bits | 1D DP |  |
| Bit manipulation | Work bit by bit | [LC-1318](https://leetcode.com/problems/minimum-flips-to-make-a-or-b-equal-to-c/) Minimum Flips to Make a OR b Equal to c |  |  |
| Trie | Walk by prefix | [LC-208](https://leetcode.com/problems/implement-trie-prefix-tree/) Implement Trie (Prefix Tree) |  |  |
| Trie | Walk by prefix | [LC-1268](https://leetcode.com/problems/search-suggestions-system/) Search Suggestions System |  |  |
