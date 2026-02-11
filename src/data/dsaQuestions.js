// Comprehensive DSA Questions Database
// Source: LeetCode's Pick Topic-wise problems

export const DSA_QUESTIONS = {
    arrays: {
        name: "Arrays",
        icon: "📊",
        color: "#6366f1",
        easy: [
            { id: 1, title: "Two Sum", url: "https://leetcode.com/problems/two-sum/", pattern: "Hash Map" },
            { id: 2, title: "Best Time to Buy and Sell Stock", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/", pattern: "Kadane's Algorithm" },
            { id: 3, title: "Plus One", url: "https://leetcode.com/problems/plus-one/", pattern: "Array Manipulation" },
            { id: 4, title: "Move Zeroes", url: "https://leetcode.com/problems/move-zeroes/", pattern: "Two Pointers" },
            { id: 5, title: "Best Time to Buy and Sell Stock II", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/", pattern: "Greedy" },
            { id: 6, title: "Running Sum of 1d Array", url: "https://leetcode.com/problems/running-sum-of-1d-array/", pattern: "Prefix Sum" },
            { id: 7, title: "Find Pivot Index", url: "https://leetcode.com/problems/find-pivot-index/", pattern: "Prefix Sum" },
            { id: 8, title: "Majority Element", url: "https://leetcode.com/problems/majority-element/", pattern: "Boyer-Moore Voting" },
            { id: 9, title: "Fibonacci Number", url: "https://leetcode.com/problems/fibonacci-number/", pattern: "Dynamic Programming" },
            { id: 10, title: "Squares of a Sorted Array", url: "https://leetcode.com/problems/squares-of-a-sorted-array/", pattern: "Two Pointers" },
            { id: 11, title: "Pascal's Triangle", url: "https://leetcode.com/problems/pascals-triangle/", pattern: "Array Manipulation" },
            { id: 12, title: "Remove Duplicates from Sorted Array", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-array/", pattern: "Two Pointers" }
        ],
        medium: [
            { id: 13, title: "Merge Intervals", url: "https://leetcode.com/problems/merge-intervals/", pattern: "Interval Merging" },
            { id: 14, title: "3Sum", url: "https://leetcode.com/problems/3sum/", pattern: "Two Pointers" },
            { id: 15, title: "Product of Array Except Self", url: "https://leetcode.com/problems/product-of-array-except-self/", pattern: "Prefix/Suffix" },
            { id: 16, title: "Insert Delete GetRandom O(1)", url: "https://leetcode.com/problems/insert-delete-getrandom-o1/", pattern: "Hash Map + Array" },
            { id: 17, title: "Subarray Sum Equals K", url: "https://leetcode.com/problems/subarray-sum-equals-k/", pattern: "Prefix Sum + Hash Map" },
            { id: 18, title: "Next Permutation", url: "https://leetcode.com/problems/next-permutation/", pattern: "Array Manipulation" },
            { id: 19, title: "Spiral Matrix", url: "https://leetcode.com/problems/spiral-matrix/", pattern: "Matrix Traversal" },
            { id: 20, title: "Container With Most Water", url: "https://leetcode.com/problems/container-with-most-water/", pattern: "Two Pointers" },
            { id: 21, title: "Rotate Image", url: "https://leetcode.com/problems/rotate-image/", pattern: "Matrix Manipulation" },
            { id: 22, title: "Word Search", url: "https://leetcode.com/problems/word-search/", pattern: "Backtracking" },
            { id: 23, title: "3Sum Closest", url: "https://leetcode.com/problems/3sum-closest/", pattern: "Two Pointers" },
            { id: 24, title: "Game of Life", url: "https://leetcode.com/problems/game-of-life/", pattern: "Matrix Simulation" },
            { id: 25, title: "Pairs of Songs With Total Durations Divisible by 60", url: "https://leetcode.com/problems/pairs-of-songs-with-total-durations-divisible-by-60/", pattern: "Hash Map" },
            { id: 26, title: "4Sum", url: "https://leetcode.com/problems/4sum/", pattern: "Two Pointers" },
            { id: 27, title: "Find the Duplicate Number", url: "https://leetcode.com/problems/find-the-duplicate-number/", pattern: "Floyd's Cycle Detection" },
            { id: 28, title: "Combination Sum", url: "https://leetcode.com/problems/combination-sum/", pattern: "Backtracking" },
            { id: 29, title: "Jump Game II", url: "https://leetcode.com/problems/jump-game-ii/", pattern: "Greedy" },
            { id: 30, title: "Maximum Points You Can Obtain from Cards", url: "https://leetcode.com/problems/maximum-points-you-can-obtain-from-cards/", pattern: "Sliding Window" },
            { id: 31, title: "Maximum Area of a Piece of Cake After Horizontal and Vertical Cuts", url: "https://leetcode.com/problems/maximum-area-of-a-piece-of-cake-after-horizontal-and-vertical-cuts/", pattern: "Sorting" },
            { id: 32, title: "Max Area of Island", url: "https://leetcode.com/problems/max-area-of-island/", pattern: "DFS/BFS" },
            { id: 33, title: "Find All Duplicates in an Array", url: "https://leetcode.com/problems/find-all-duplicates-in-an-array/", pattern: "Cyclic Sort" },
            { id: 34, title: "K-diff Pairs in an Array", url: "https://leetcode.com/problems/k-diff-pairs-in-an-array/", pattern: "Hash Map" },
            { id: 35, title: "Subsets", url: "https://leetcode.com/problems/subsets/", pattern: "Backtracking" },
            { id: 36, title: "Invalid Transactions", url: "https://leetcode.com/problems/invalid-transactions/", pattern: "String Parsing" },
            { id: 37, title: "Jump Game", url: "https://leetcode.com/problems/jump-game/", pattern: "Greedy" },
            { id: 38, title: "Subarray Sums Divisible by K", url: "https://leetcode.com/problems/subarray-sums-divisible-by-k/", pattern: "Prefix Sum + Modulo" }
        ],
        hard: [
            { id: 39, title: "First Missing Positive", url: "https://leetcode.com/problems/first-missing-positive/", pattern: "Cyclic Sort" },
            { id: 40, title: "Largest Rectangle in Histogram", url: "https://leetcode.com/problems/largest-rectangle-in-histogram/", pattern: "Monotonic Stack" },
            { id: 41, title: "Insert Delete GetRandom O(1) - Duplicates allowed", url: "https://leetcode.com/problems/insert-delete-getrandom-o1-duplicates-allowed/", pattern: "Hash Map + Array" },
            { id: 42, title: "Best Time to Buy and Sell Stock III", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/", pattern: "Dynamic Programming" },
            { id: 43, title: "Max Value of Equation", url: "https://leetcode.com/problems/max-value-of-equation/", pattern: "Monotonic Deque" }
        ]
    },
    dynamicProgramming: {
        name: "Dynamic Programming",
        icon: "🧮",
        color: "#8b5cf6",
        easy: [
            { id: 44, title: "Maximum Subarray", url: "https://leetcode.com/problems/maximum-subarray/", pattern: "Kadane's Algorithm" },
            { id: 45, title: "Climbing Stairs", url: "https://leetcode.com/problems/climbing-stairs", pattern: "Fibonacci Pattern" },
            { id: 46, title: "Divisor Game", url: "https://leetcode.com/problems/divisor-game/", pattern: "Game Theory" },
            { id: 47, title: "Counting Bits", url: "https://leetcode.com/problems/counting-bits/", pattern: "Bit Manipulation DP" }
        ],
        medium: [
            { id: 48, title: "Decode Ways", url: "https://leetcode.com/problems/decode-ways/", pattern: "String DP" },
            { id: 49, title: "Word Break", url: "https://leetcode.com/problems/word-break/", pattern: "String DP" },
            { id: 50, title: "Delete and Earn", url: "https://leetcode.com/problems/delete-and-earn/", pattern: "House Robber Variant" },
            { id: 51, title: "Maximal Square", url: "https://leetcode.com/problems/maximal-square/", pattern: "Matrix DP" },
            { id: 52, title: "Coin Change", url: "https://leetcode.com/problems/coin-change/", pattern: "Unbounded Knapsack" },
            { id: 53, title: "Maximum Product Subarray", url: "https://leetcode.com/problems/maximum-product-subarray/", pattern: "Kadane's Variant" },
            { id: 54, title: "Maximum Length of Repeated Subarray", url: "https://leetcode.com/problems/maximum-length-of-repeated-subarray/", pattern: "LCS Variant" },
            { id: 55, title: "Palindromic Substrings", url: "https://leetcode.com/problems/palindromic-substrings/", pattern: "Expand Around Center" },
            { id: 56, title: "House Robber", url: "https://leetcode.com/problems/house-robber/", pattern: "Linear DP" },
            { id: 57, title: "Continuous Subarray Sum", url: "https://leetcode.com/problems/continuous-subarray-sum/", pattern: "Prefix Sum + Modulo" },
            { id: 58, title: "Knight Dialer", url: "https://leetcode.com/problems/knight-dialer/", pattern: "State Machine DP" },
            { id: 59, title: "Longest Increasing Subsequence", url: "https://leetcode.com/problems/longest-increasing-subsequence/", pattern: "LIS Pattern" },
            { id: 60, title: "Unique Paths", url: "https://leetcode.com/problems/unique-paths/", pattern: "Grid DP" },
            { id: 61, title: "Count Square Submatrices with All Ones", url: "https://leetcode.com/problems/count-square-submatrices-with-all-ones/", pattern: "Matrix DP" },
            { id: 62, title: "Range Sum Query 2D - Immutable", url: "https://leetcode.com/problems/range-sum-query-2d-immutable/", pattern: "Prefix Sum 2D" },
            { id: 63, title: "Longest Arithmetic Subsequence", url: "https://leetcode.com/problems/longest-arithmetic-subsequence/", pattern: "Hash Map DP" }
        ],
        hard: [
            { id: 64, title: "Trapping Rain Water", url: "https://leetcode.com/problems/trapping-rain-water/", pattern: "Two Pointers / Stack" },
            { id: 65, title: "Word Break II", url: "https://leetcode.com/problems/word-break-ii/", pattern: "Backtracking + Memoization" },
            { id: 66, title: "Regular Expression Matching", url: "https://leetcode.com/problems/regular-expression-matching/", pattern: "2D DP" },
            { id: 67, title: "Maximal Rectangle", url: "https://leetcode.com/problems/maximal-rectangle/", pattern: "Stack + Histogram" },
            { id: 68, title: "Longest Valid Parentheses", url: "https://leetcode.com/problems/longest-valid-parentheses/", pattern: "Stack / DP" },
            { id: 69, title: "Edit Distance", url: "https://leetcode.com/problems/edit-distance/", pattern: "2D DP" },
            { id: 70, title: "Minimum Difficulty of a Job Schedule", url: "https://leetcode.com/problems/minimum-difficulty-of-a-job-schedule/", pattern: "Interval DP" },
            { id: 71, title: "Frog Jump", url: "https://leetcode.com/problems/frog-jump/", pattern: "Hash Map DP" },
            { id: 72, title: "Best Time to Buy and Sell Stock IV", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/", pattern: "State Machine DP" },
            { id: 73, title: "Burst Balloons", url: "https://leetcode.com/problems/burst-balloons/", pattern: "Interval DP" },
            { id: 74, title: "Minimum Cost to Merge Stones", url: "https://leetcode.com/problems/minimum-cost-to-merge-stones/", pattern: "Interval DP" },
            { id: 75, title: "Minimum Insertion Steps to Make a String Palindrome", url: "https://leetcode.com/problems/minimum-insertion-steps-to-make-a-string-palindrome/", pattern: "LCS Variant" },
            { id: 76, title: "Super Egg Drop", url: "https://leetcode.com/problems/super-egg-drop/", pattern: "Binary Search + DP" },
            { id: 77, title: "Count Different Palindromic Subsequences", url: "https://leetcode.com/problems/count-different-palindromic-subsequences/", pattern: "Interval DP" },
            { id: 78, title: "Minimum Cost to Cut a Stick", url: "https://leetcode.com/problems/minimum-cost-to-cut-a-stick/", pattern: "Interval DP" }
        ]
    },
    strings: {
        name: "Strings",
        icon: "📝",
        color: "#ec4899",
        easy: [
            { id: 79, title: "Add Strings", url: "https://leetcode.com/problems/add-strings/", pattern: "String Manipulation" },
            { id: 80, title: "Longest Common Prefix", url: "https://leetcode.com/problems/longest-common-prefix/", pattern: "String Comparison" },
            { id: 81, title: "Valid Palindrome II", url: "https://leetcode.com/problems/valid-palindrome-ii/", pattern: "Two Pointers" },
            { id: 82, title: "Roman to Integer", url: "https://leetcode.com/problems/roman-to-integer/", pattern: "Hash Map" },
            { id: 83, title: "Implement strStr()", url: "https://leetcode.com/problems/implement-strstr/", pattern: "KMP / Rabin-Karp" }
        ],
        medium: [
            { id: 84, title: "Longest Substring Without Repeating Characters", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/", pattern: "Sliding Window" },
            { id: 85, title: "Minimum Remove to Make Valid Parentheses", url: "https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/", pattern: "Stack" },
            { id: 86, title: "Longest Palindromic Substring", url: "https://leetcode.com/problems/longest-palindromic-substring/", pattern: "Expand Around Center" },
            { id: 87, title: "Group Anagrams", url: "https://leetcode.com/problems/group-anagrams/", pattern: "Hash Map + Sorting" },
            { id: 88, title: "Generate Parentheses", url: "https://leetcode.com/problems/generate-parentheses/", pattern: "Backtracking" },
            { id: 89, title: "Basic Calculator II", url: "https://leetcode.com/problems/basic-calculator-ii/", pattern: "Stack" },
            { id: 90, title: "Integer to Roman", url: "https://leetcode.com/problems/integer-to-roman/", pattern: "Greedy" },
            { id: 91, title: "Reverse Words in a String", url: "https://leetcode.com/problems/reverse-words-in-a-string/", pattern: "Two Pointers" },
            { id: 92, title: "Simplify Path", url: "https://leetcode.com/problems/simplify-path/", pattern: "Stack" },
            { id: 93, title: "Zigzag Conversion", url: "https://leetcode.com/problems/zigzag-conversion/", pattern: "String Simulation" }
        ],
        hard: [
            { id: 94, title: "Text Justification", url: "https://leetcode.com/problems/text-justification/", pattern: "Greedy + Simulation" },
            { id: 95, title: "Integer to English Words", url: "https://leetcode.com/problems/integer-to-english-words/", pattern: "Recursion" },
            { id: 96, title: "Minimum Window Substring", url: "https://leetcode.com/problems/minimum-window-substring/", pattern: "Sliding Window" },
            { id: 97, title: "Valid Number", url: "https://leetcode.com/problems/valid-number/", pattern: "State Machine" },
            { id: 98, title: "Distinct Subsequences", url: "https://leetcode.com/problems/distinct-subsequences/", pattern: "2D DP" },
            { id: 99, title: "Smallest Range Covering Elements from K Lists", url: "https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/", pattern: "Heap + Sliding Window" },
            { id: 100, title: "Substring with Concatenation of All Words", url: "https://leetcode.com/problems/substring-with-concatenation-of-all-words/", pattern: "Hash Map + Sliding Window" }
        ]
    },
    maths: {
        name: "Maths",
        icon: "🔢",
        color: "#f59e0b",
        easy: [
            { id: 101, title: "Reverse Integer", url: "https://leetcode.com/problems/reverse-integer/", pattern: "Math Manipulation" },
            { id: 102, title: "Add Binary", url: "https://leetcode.com/problems/add-binary/", pattern: "Bit Manipulation" },
            { id: 103, title: "Palindrome Number", url: "https://leetcode.com/problems/palindrome-number/", pattern: "Math" },
            { id: 104, title: "Minimum Moves to Equal Array Elements", url: "https://leetcode.com/problems/minimum-moves-to-equal-array-elements/", pattern: "Math Insight" },
            { id: 105, title: "Happy Number", url: "https://leetcode.com/problems/happy-number/", pattern: "Floyd's Cycle Detection" },
            { id: 106, title: "Excel Sheet Column Title", url: "https://leetcode.com/problems/excel-sheet-column-title/", pattern: "Base Conversion" },
            { id: 107, title: "Missing Number", url: "https://leetcode.com/problems/missing-number/", pattern: "XOR / Math" },
            { id: 108, title: "Maximum Product of Three Numbers", url: "https://leetcode.com/problems/maximum-product-of-three-numbers/", pattern: "Sorting" },
            { id: 109, title: "Power of Two", url: "https://leetcode.com/problems/power-of-two/", pattern: "Bit Manipulation" }
        ],
        medium: [
            { id: 110, title: "Encode and Decode TinyURL", url: "https://leetcode.com/problems/encode-and-decode-tinyurl/", pattern: "Hashing" },
            { id: 111, title: "String to Integer (atoi)", url: "https://leetcode.com/problems/string-to-integer-atoi/", pattern: "String Parsing" },
            { id: 112, title: "Multiply Strings", url: "https://leetcode.com/problems/multiply-strings/", pattern: "Math Simulation" },
            { id: 113, title: "Angle Between Hands of a Clock", url: "https://leetcode.com/problems/angle-between-hands-of-a-clock/", pattern: "Math" },
            { id: 114, title: "Integer Break", url: "https://leetcode.com/problems/integer-break/", pattern: "DP / Math" },
            { id: 115, title: "Valid Square", url: "https://leetcode.com/problems/valid-square/", pattern: "Geometry" },
            { id: 116, title: "The kth Factor of n", url: "https://leetcode.com/problems/the-kth-factor-of-n/", pattern: "Math" }
        ],
        hard: [
            { id: 117, title: "Basic Calculator", url: "https://leetcode.com/problems/basic-calculator/", pattern: "Stack + Recursion" },
            { id: 118, title: "Max Points on a Line", url: "https://leetcode.com/problems/max-points-on-a-line/", pattern: "Hash Map + GCD" },
            { id: 119, title: "Permutation Sequence", url: "https://leetcode.com/problems/permutation-sequence/", pattern: "Factorial Number System" },
            { id: 120, title: "Number of Digit One", url: "https://leetcode.com/problems/number-of-digit-one/", pattern: "Digit DP" }
        ]
    },
    greedy: {
        name: "Greedy",
        icon: "🎯",
        color: "#10b981",
        easy: [],
        medium: [
            { id: 121, title: "Task Scheduler", url: "https://leetcode.com/problems/task-scheduler/", pattern: "Greedy + Heap" },
            { id: 122, title: "Gas Station", url: "https://leetcode.com/problems/gas-station/", pattern: "Greedy" },
            { id: 123, title: "Minimum Deletion Cost to Avoid Repeating Letters", url: "https://leetcode.com/problems/minimum-deletion-cost-to-avoid-repeating-letters/", pattern: "Greedy" },
            { id: 124, title: "Maximum Number of Events That Can Be Attended", url: "https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended/", pattern: "Greedy + Heap" },
            { id: 125, title: "Minimum Deletions to Make Character Frequencies Unique", url: "https://leetcode.com/problems/minimum-deletions-to-make-character-frequencies-unique/", pattern: "Greedy + Hash Set" },
            { id: 126, title: "Remove K Digits", url: "https://leetcode.com/problems/remove-k-digits/", pattern: "Monotonic Stack" },
            { id: 127, title: "Restore the Array From Adjacent Pairs", url: "https://leetcode.com/problems/restore-the-array-from-adjacent-pairs/", pattern: "Hash Map + Graph" },
            { id: 128, title: "Non-overlapping Intervals", url: "https://leetcode.com/problems/non-overlapping-intervals/", pattern: "Interval Scheduling" }
        ],
        hard: [
            { id: 129, title: "Candy", url: "https://leetcode.com/problems/candy/", pattern: "Two Pass Greedy" },
            { id: 130, title: "Minimum Number of Taps to Open to Water a Garden", url: "https://leetcode.com/problems/minimum-number-of-taps-to-open-to-water-a-garden/", pattern: "Jump Game Variant" },
            { id: 131, title: "Create Maximum Number", url: "https://leetcode.com/problems/create-maximum-number/", pattern: "Monotonic Stack + Merge" }
        ]
    },
    dfs: {
        name: "DFS",
        icon: "🌲",
        color: "#14b8a6",
        easy: [],
        medium: [
            { id: 132, title: "Letter Combinations of a Phone Number", url: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/", pattern: "Backtracking" },
            { id: 133, title: "Course Schedule II", url: "https://leetcode.com/problems/course-schedule-ii/", pattern: "Topological Sort" },
            { id: 134, title: "Decode String", url: "https://leetcode.com/problems/decode-string/", pattern: "Stack / Recursion" },
            { id: 135, title: "Number of Provinces", url: "https://leetcode.com/problems/number-of-provinces/", pattern: "Union Find / DFS" },
            { id: 136, title: "Clone Graph", url: "https://leetcode.com/problems/clone-graph/", pattern: "BFS / DFS + Hash Map" },
            { id: 137, title: "Shortest Bridge", url: "https://leetcode.com/problems/shortest-bridge/", pattern: "DFS + BFS" },
            { id: 138, title: "All Paths From Source to Target", url: "https://leetcode.com/problems/all-paths-from-source-to-target/", pattern: "Backtracking" },
            { id: 139, title: "Surrounded Regions", url: "https://leetcode.com/problems/surrounded-regions/", pattern: "DFS / BFS" },
            { id: 140, title: "House Robber III", url: "https://leetcode.com/problems/house-robber-iii/", pattern: "Tree DP" }
        ],
        hard: [
            { id: 141, title: "Critical Connections in a Network", url: "https://leetcode.com/problems/critical-connections-in-a-network/", pattern: "Tarjan's Algorithm" },
            { id: 142, title: "Remove Invalid Parentheses", url: "https://leetcode.com/problems/remove-invalid-parentheses/", pattern: "BFS / Backtracking" },
            { id: 143, title: "Longest Increasing Path in a Matrix", url: "https://leetcode.com/problems/longest-increasing-path-in-a-matrix/", pattern: "DFS + Memoization" },
            { id: 144, title: "Concatenated Words", url: "https://leetcode.com/problems/concatenated-words/", pattern: "Trie + DFS" },
            { id: 145, title: "Making A Large Island", url: "https://leetcode.com/problems/making-a-large-island/", pattern: "DFS + Union Find" },
            { id: 146, title: "Contain Virus", url: "https://leetcode.com/problems/contain-virus/", pattern: "Simulation + DFS" },
            { id: 147, title: "24 Game", url: "https://leetcode.com/problems/24-game/", pattern: "Backtracking" },
            { id: 148, title: "Remove Boxes", url: "https://leetcode.com/problems/remove-boxes/", pattern: "Interval DP" }
        ]
    },
    tree: {
        name: "Tree",
        icon: "🌳",
        color: "#22c55e",
        easy: [
            { id: 149, title: "Diameter of Binary Tree", url: "https://leetcode.com/problems/diameter-of-binary-tree/", pattern: "DFS" },
            { id: 150, title: "Invert Binary Tree", url: "https://leetcode.com/problems/invert-binary-tree/", pattern: "Recursion" },
            { id: 151, title: "Subtree of Another Tree", url: "https://leetcode.com/problems/subtree-of-another-tree/", pattern: "Recursion" },
            { id: 152, title: "Range Sum of BST", url: "https://leetcode.com/problems/range-sum-of-bst/", pattern: "BST Traversal" },
            { id: 153, title: "Symmetric Tree", url: "https://leetcode.com/problems/symmetric-tree/", pattern: "Recursion" },
            { id: 154, title: "Convert Sorted Array to Binary Search Tree", url: "https://leetcode.com/problems/convert-sorted-array-to-binary-search-tree/", pattern: "Divide and Conquer" },
            { id: 155, title: "Merge Two Binary Trees", url: "https://leetcode.com/problems/merge-two-binary-trees/", pattern: "Recursion" },
            { id: 156, title: "Maximum Depth of Binary Tree", url: "https://leetcode.com/problems/maximum-depth-of-binary-tree/", pattern: "DFS" },
            { id: 157, title: "Binary Tree Paths", url: "https://leetcode.com/problems/binary-tree-paths/", pattern: "DFS" },
            { id: 158, title: "Same Tree", url: "https://leetcode.com/problems/same-tree/", pattern: "Recursion" },
            { id: 159, title: "Lowest Common Ancestor of a Binary Search Tree", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/", pattern: "BST Property" },
            { id: 160, title: "Path Sum", url: "https://leetcode.com/problems/path-sum/", pattern: "DFS" },
            { id: 161, title: "Minimum Absolute Difference in BST", url: "https://leetcode.com/problems/minimum-absolute-difference-in-bst/", pattern: "Inorder Traversal" },
            { id: 162, title: "Sum of Left Leaves", url: "https://leetcode.com/problems/sum-of-left-leaves/", pattern: "DFS" },
            { id: 163, title: "Balanced Binary Tree", url: "https://leetcode.com/problems/balanced-binary-tree/", pattern: "DFS" },
            { id: 164, title: "Binary Tree Inorder Traversal", url: "https://leetcode.com/problems/binary-tree-inorder-traversal/", pattern: "Stack / Morris" }
        ],
        medium: [
            { id: 165, title: "Count Good Nodes in Binary Tree", url: "https://leetcode.com/problems/count-good-nodes-in-binary-tree/", pattern: "DFS" },
            { id: 166, title: "Lowest Common Ancestor of a Binary Tree", url: "https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/", pattern: "DFS" },
            { id: 167, title: "Binary Tree Right Side View", url: "https://leetcode.com/problems/binary-tree-right-side-view/", pattern: "BFS / DFS" },
            { id: 168, title: "All Nodes Distance K in Binary Tree", url: "https://leetcode.com/problems/all-nodes-distance-k-in-binary-tree/", pattern: "Graph Conversion + BFS" },
            { id: 169, title: "Validate Binary Search Tree", url: "https://leetcode.com/problems/validate-binary-search-tree/", pattern: "Inorder / Range Check" },
            { id: 170, title: "Binary Tree Zigzag Level Order Traversal", url: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/", pattern: "BFS" },
            { id: 171, title: "Binary Search Tree Iterator", url: "https://leetcode.com/problems/binary-search-tree-iterator/", pattern: "Stack" },
            { id: 172, title: "Binary Tree Level Order Traversal", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/", pattern: "BFS" },
            { id: 173, title: "Path Sum III", url: "https://leetcode.com/problems/path-sum-iii/", pattern: "DFS + Prefix Sum" },
            { id: 174, title: "Construct Binary Tree from Preorder and Postorder Traversal", url: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-postorder-traversal/", pattern: "Recursion" },
            { id: 175, title: "Unique Binary Search Trees", url: "https://leetcode.com/problems/unique-binary-search-trees/", pattern: "Catalan Numbers" },
            { id: 176, title: "Recover Binary Search Tree", url: "https://leetcode.com/problems/recover-binary-search-tree/", pattern: "Morris Traversal" },
            { id: 177, title: "Populating Next Right Pointers in Each Node", url: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node/", pattern: "BFS / Level Linking" },
            { id: 178, title: "Flatten Binary Tree to Linked List", url: "https://leetcode.com/problems/flatten-binary-tree-to-linked-list/", pattern: "Preorder" },
            { id: 179, title: "Maximum Width of Binary Tree", url: "https://leetcode.com/problems/maximum-width-of-binary-tree/", pattern: "BFS" },
            { id: 180, title: "Unique Binary Search Trees II", url: "https://leetcode.com/problems/unique-binary-search-trees-ii/", pattern: "Recursion + Memoization" },
            { id: 181, title: "Kth Smallest Element in a BST", url: "https://leetcode.com/problems/kth-smallest-element-in-a-bst/", pattern: "Inorder Traversal" },
            { id: 182, title: "Redundant Connection", url: "https://leetcode.com/problems/redundant-connection/", pattern: "Union Find" }
        ],
        hard: [
            { id: 183, title: "Serialize and Deserialize Binary Tree", url: "https://leetcode.com/problems/serialize-and-deserialize-binary-tree/", pattern: "BFS / DFS" },
            { id: 184, title: "Binary Tree Maximum Path Sum", url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/", pattern: "DFS" },
            { id: 185, title: "Vertical Order Traversal of a Binary Tree", url: "https://leetcode.com/problems/vertical-order-traversal-of-a-binary-tree/", pattern: "BFS + Sorting" },
            { id: 186, title: "Binary Tree Cameras", url: "https://leetcode.com/problems/binary-tree-cameras/", pattern: "Greedy + DFS" },
            { id: 187, title: "Sum of Distances in Tree", url: "https://leetcode.com/problems/sum-of-distances-in-tree/", pattern: "Rerooting DP" },
            { id: 188, title: "Number of Ways to Reconstruct a Tree", url: "https://leetcode.com/problems/number-of-ways-to-reconstruct-a-tree/", pattern: "Graph Theory" },
            { id: 189, title: "Redundant Connection II", url: "https://leetcode.com/problems/redundant-connection-ii/", pattern: "Union Find" }
        ]
    },
    hashTable: {
        name: "Hash Table",
        icon: "🗂️",
        color: "#f97316",
        easy: [
            { id: 190, title: "Verifying an Alien Dictionary", url: "https://leetcode.com/problems/verifying-an-alien-dictionary/", pattern: "Hash Map" },
            { id: 191, title: "Design HashMap", url: "https://leetcode.com/problems/design-hashmap/", pattern: "Hash Table Design" }
        ],
        medium: [
            { id: 192, title: "Top K Frequent Elements", url: "https://leetcode.com/problems/top-k-frequent-elements/", pattern: "Bucket Sort / Heap" },
            { id: 193, title: "Design Twitter", url: "https://leetcode.com/problems/design-twitter/", pattern: "OOP + Heap" }
        ],
        hard: []
    },
    binarySearch: {
        name: "Binary Search",
        icon: "🔍",
        color: "#3b82f6",
        easy: [
            { id: 194, title: "Sqrt(x)", url: "https://leetcode.com/problems/sqrtx/", pattern: "Binary Search" },
            { id: 195, title: "Binary Search", url: "https://leetcode.com/problems/binary-search/", pattern: "Binary Search" },
            { id: 196, title: "Count Negative Numbers in a Sorted Matrix", url: "https://leetcode.com/problems/count-negative-numbers-in-a-sorted-matrix/", pattern: "Binary Search" },
            { id: 197, title: "Peak Index in a Mountain Array", url: "https://leetcode.com/problems/peak-index-in-a-mountain-array/", pattern: "Binary Search" }
        ],
        medium: [
            { id: 198, title: "Time Based Key-Value Store", url: "https://leetcode.com/problems/time-based-key-value-store/", pattern: "Binary Search" },
            { id: 199, title: "Search in Rotated Sorted Array", url: "https://leetcode.com/problems/search-in-rotated-sorted-array/", pattern: "Binary Search" },
            { id: 200, title: "Pow(x, n)", url: "https://leetcode.com/problems/powx-n/", pattern: "Binary Exponentiation" },
            { id: 201, title: "Find First and Last Position of Element in Sorted Array", url: "https://leetcode.com/problems/find-first-and-last-position-of-element-in-sorted-array/", pattern: "Binary Search" },
            { id: 202, title: "Find Peak Element", url: "https://leetcode.com/problems/find-peak-element/", pattern: "Binary Search" },
            { id: 203, title: "Search a 2D Matrix", url: "https://leetcode.com/problems/search-a-2d-matrix/", pattern: "Binary Search" },
            { id: 204, title: "Divide Two Integers", url: "https://leetcode.com/problems/divide-two-integers/", pattern: "Bit Manipulation" },
            { id: 205, title: "Capacity To Ship Packages Within D Days", url: "https://leetcode.com/problems/capacity-to-ship-packages-within-d-days/", pattern: "Binary Search on Answer" },
            { id: 206, title: "Minimum Limit of Balls in a Bag", url: "https://leetcode.com/problems/minimum-limit-of-balls-in-a-bag/", pattern: "Binary Search on Answer" }
        ],
        hard: [
            { id: 207, title: "Median of Two Sorted Arrays", url: "https://leetcode.com/problems/median-of-two-sorted-arrays/", pattern: "Binary Search" },
            { id: 208, title: "Count of Smaller Numbers After Self", url: "https://leetcode.com/problems/count-of-smaller-numbers-after-self/", pattern: "Merge Sort / BIT" },
            { id: 209, title: "Max Sum of Rectangle No Larger Than K", url: "https://leetcode.com/problems/max-sum-of-rectangle-no-larger-than-k/", pattern: "Prefix Sum + BST" },
            { id: 210, title: "Split Array Largest Sum", url: "https://leetcode.com/problems/split-array-largest-sum/", pattern: "Binary Search on Answer" },
            { id: 211, title: "Shortest Subarray with Sum at Least K", url: "https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/", pattern: "Monotonic Deque" }
        ]
    },
    bfs: {
        name: "BFS",
        icon: "🌊",
        color: "#0ea5e9",
        easy: [],
        medium: [
            { id: 212, title: "Number of Islands", url: "https://leetcode.com/problems/number-of-islands/", pattern: "BFS / DFS" },
            { id: 213, title: "Rotting Oranges", url: "https://leetcode.com/problems/rotting-oranges/", pattern: "Multi-source BFS" },
            { id: 214, title: "Snakes and Ladders", url: "https://leetcode.com/problems/snakes-and-ladders/", pattern: "BFS" },
            { id: 215, title: "Is Graph Bipartite?", url: "https://leetcode.com/problems/is-graph-bipartite/", pattern: "BFS / DFS Coloring" },
            { id: 216, title: "Minimum Jumps to Reach Home", url: "https://leetcode.com/problems/minimum-jumps-to-reach-home/", pattern: "BFS" }
        ],
        hard: [
            { id: 217, title: "Word Ladder", url: "https://leetcode.com/problems/word-ladder/", pattern: "BFS" },
            { id: 218, title: "Word Ladder II", url: "https://leetcode.com/problems/word-ladder-ii/", pattern: "BFS + Backtracking" },
            { id: 219, title: "Cut Off Trees for Golf Event", url: "https://leetcode.com/problems/cut-off-trees-for-golf-event/", pattern: "BFS + Sorting" },
            { id: 220, title: "Reachable Nodes In Subdivided Graph", url: "https://leetcode.com/problems/reachable-nodes-in-subdivided-graph/", pattern: "Dijkstra" }
        ]
    },
    twoPointer: {
        name: "Two Pointer",
        icon: "👆",
        color: "#a855f7",
        easy: [],
        medium: [
            { id: 221, title: "Partition Labels", url: "https://leetcode.com/problems/partition-labels/", pattern: "Greedy + Two Pointers" },
            { id: 222, title: "Sort Colors", url: "https://leetcode.com/problems/sort-colors/", pattern: "Dutch National Flag" },
            { id: 223, title: "Longest Repeating Character Replacement", url: "https://leetcode.com/problems/longest-repeating-character-replacement/", pattern: "Sliding Window" }
        ],
        hard: [
            { id: 224, title: "Maximum Number of Visible Points", url: "https://leetcode.com/problems/maximum-number-of-visible-points/", pattern: "Geometry + Sliding Window" },
            { id: 225, title: "Subarrays with K Different Integers", url: "https://leetcode.com/problems/subarrays-with-k-different-integers/", pattern: "Sliding Window" }
        ]
    },
    stack: {
        name: "Stack",
        icon: "📚",
        color: "#ef4444",
        easy: [
            { id: 226, title: "Min Stack", url: "https://leetcode.com/problems/min-stack/", pattern: "Stack Design" },
            { id: 227, title: "Next Greater Element I", url: "https://leetcode.com/problems/next-greater-element-i/", pattern: "Monotonic Stack" },
            { id: 228, title: "Backspace String Compare", url: "https://leetcode.com/problems/backspace-string-compare/", pattern: "Stack / Two Pointers" },
            { id: 229, title: "Implement Queue using Stacks", url: "https://leetcode.com/problems/implement-queue-using-stacks/", pattern: "Stack Design" },
            { id: 230, title: "Implement Stack using Queues", url: "https://leetcode.com/problems/implement-stack-using-queues/", pattern: "Queue Design" }
        ],
        medium: [
            { id: 231, title: "Remove All Adjacent Duplicates in String II", url: "https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string-ii/", pattern: "Stack" },
            { id: 232, title: "Daily Temperatures", url: "https://leetcode.com/problems/daily-temperatures/", pattern: "Monotonic Stack" },
            { id: 233, title: "Flatten Nested List Iterator", url: "https://leetcode.com/problems/flatten-nested-list-iterator/", pattern: "Stack" },
            { id: 234, title: "Online Stock Span", url: "https://leetcode.com/problems/online-stock-span/", pattern: "Monotonic Stack" },
            { id: 235, title: "Minimum Cost Tree From Leaf Values", url: "https://leetcode.com/problems/minimum-cost-tree-from-leaf-values/", pattern: "Monotonic Stack" },
            { id: 236, title: "Sum of Subarray Minimums", url: "https://leetcode.com/problems/sum-of-subarray-minimums/", pattern: "Monotonic Stack" },
            { id: 237, title: "Evaluate Reverse Polish Notation", url: "https://leetcode.com/problems/evaluate-reverse-polish-notation/", pattern: "Stack" }
        ],
        hard: []
    },
    graph: {
        name: "Graph",
        icon: "🕸️",
        color: "#06b6d4",
        easy: [
            { id: 238, title: "Employee Importance", url: "https://leetcode.com/problems/employee-importance/", pattern: "BFS / DFS" },
            { id: 239, title: "Find the Town Judge", url: "https://leetcode.com/problems/find-the-town-judge/", pattern: "Graph Degree" }
        ],
        medium: [
            { id: 240, title: "Evaluate Division", url: "https://leetcode.com/problems/evaluate-division/", pattern: "Graph DFS" },
            { id: 241, title: "Accounts Merge", url: "https://leetcode.com/problems/accounts-merge/", pattern: "Union Find" },
            { id: 242, title: "Network Delay Time", url: "https://leetcode.com/problems/network-delay-time/", pattern: "Dijkstra" },
            { id: 243, title: "Find Eventual Safe States", url: "https://leetcode.com/problems/find-eventual-safe-states/", pattern: "Topological Sort" },
            { id: 244, title: "Keys and Rooms", url: "https://leetcode.com/problems/keys-and-rooms/", pattern: "BFS / DFS" },
            { id: 245, title: "Possible Bipartition", url: "https://leetcode.com/problems/possible-bipartition/", pattern: "Graph Coloring" },
            { id: 246, title: "Most Stones Removed with Same Row or Column", url: "https://leetcode.com/problems/most-stones-removed-with-same-row-or-column/", pattern: "Union Find" },
            { id: 247, title: "Regions Cut By Slashes", url: "https://leetcode.com/problems/regions-cut-by-slashes/", pattern: "Union Find" },
            { id: 248, title: "Satisfiability of Equality Equations", url: "https://leetcode.com/problems/satisfiability-of-equality-equations/", pattern: "Union Find" },
            { id: 249, title: "As Far from Land as Possible", url: "https://leetcode.com/problems/as-far-from-land-as-possible/", pattern: "Multi-source BFS" },
            { id: 250, title: "Number of Closed Islands", url: "https://leetcode.com/problems/number-of-closed-islands/", pattern: "DFS" },
            { id: 251, title: "Number of Operations to Make Network Connected", url: "https://leetcode.com/problems/number-of-operations-to-make-network-connected/", pattern: "Union Find" },
            { id: 252, title: "Find the City With the Smallest Number of Neighbors at a Threshold Distance", url: "https://leetcode.com/problems/find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance/", pattern: "Floyd-Warshall / Dijkstra" },
            { id: 253, title: "Time Needed to Inform All Employees", url: "https://leetcode.com/problems/time-needed-to-inform-all-employees/", pattern: "DFS / BFS" }
        ],
        hard: []
    },
    linkedList: {
        name: "Linked List",
        icon: "🔗",
        color: "#84cc16",
        easy: [
            { id: 254, title: "Delete Node in a Linked List", url: "https://leetcode.com/problems/delete-node-in-a-linked-list/", pattern: "Node Manipulation" },
            { id: 255, title: "Middle of the Linked List", url: "https://leetcode.com/problems/middle-of-the-linked-list/", pattern: "Two Pointers" },
            { id: 256, title: "Convert Binary Number in a Linked List to Integer", url: "https://leetcode.com/problems/convert-binary-number-in-a-linked-list-to-integer/", pattern: "Bit Manipulation" },
            { id: 257, title: "Design HashSet", url: "https://leetcode.com/problems/design-hashset/", pattern: "Hash Table Design" },
            { id: 258, title: "Design HashMap", url: "https://leetcode.com/problems/design-hashmap/", pattern: "Hash Table Design" },
            { id: 259, title: "Reverse Linked List", url: "https://leetcode.com/problems/reverse-linked-list/", pattern: "Iterative / Recursive" },
            { id: 260, title: "Merge Two Sorted Lists", url: "https://leetcode.com/problems/merge-two-sorted-lists/", pattern: "Two Pointers" },
            { id: 261, title: "Remove Duplicates from Sorted List", url: "https://leetcode.com/problems/remove-duplicates-from-sorted-list/", pattern: "Two Pointers" },
            { id: 262, title: "Linked List Cycle", url: "https://leetcode.com/problems/linked-list-cycle/", pattern: "Floyd's Cycle Detection" },
            { id: 263, title: "Intersection of Two Linked Lists", url: "https://leetcode.com/problems/intersection-of-two-linked-lists/", pattern: "Two Pointers" },
            { id: 264, title: "Palindrome Linked List", url: "https://leetcode.com/problems/palindrome-linked-list/", pattern: "Two Pointers + Reverse" },
            { id: 265, title: "Remove Linked List Elements", url: "https://leetcode.com/problems/remove-linked-list-elements/", pattern: "Dummy Node" }
        ],
        medium: [
            { id: 266, title: "Linked List Cycle II", url: "https://leetcode.com/problems/linked-list-cycle-ii/", pattern: "Floyd's Cycle Detection" },
            { id: 267, title: "Design Browser History", url: "https://leetcode.com/problems/design-browser-history/", pattern: "Doubly Linked List" },
            { id: 268, title: "LRU Cache", url: "https://leetcode.com/problems/lru-cache/", pattern: "Hash Map + DLL" },
            { id: 269, title: "Copy List with Random Pointer", url: "https://leetcode.com/problems/copy-list-with-random-pointer/", pattern: "Hash Map / Interweaving" }
        ],
        hard: [
            { id: 270, title: "Reverse Nodes in k-Group", url: "https://leetcode.com/problems/reverse-nodes-in-k-group/", pattern: "Iterative / Recursive" },
            { id: 271, title: "Merge k Sorted Lists", url: "https://leetcode.com/problems/merge-k-sorted-lists/", pattern: "Heap / Divide and Conquer" }
        ]
    },
    heap: {
        name: "Heap",
        icon: "⛰️",
        color: "#d946ef",
        easy: [],
        medium: [
            { id: 272, title: "K Closest Points to Origin", url: "https://leetcode.com/problems/k-closest-points-to-origin/", pattern: "Heap / Quick Select" },
            { id: 273, title: "Kth Largest Element in an Array", url: "https://leetcode.com/problems/kth-largest-element-in-an-array/", pattern: "Heap / Quick Select" },
            { id: 274, title: "Reorganize String", url: "https://leetcode.com/problems/reorganize-string/", pattern: "Max Heap" },
            { id: 275, title: "Furthest Building You Can Reach", url: "https://leetcode.com/problems/furthest-building-you-can-reach/", pattern: "Min Heap" },
            { id: 276, title: "Kth Smallest Element in a Sorted Matrix", url: "https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/", pattern: "Binary Search / Heap" },
            { id: 277, title: "Cheapest Flights Within K Stops", url: "https://leetcode.com/problems/cheapest-flights-within-k-stops/", pattern: "Bellman-Ford / BFS" },
            { id: 278, title: "Find the Most Competitive Subsequence", url: "https://leetcode.com/problems/find-the-most-competitive-subsequence/", pattern: "Monotonic Stack" },
            { id: 279, title: "Ugly Number II", url: "https://leetcode.com/problems/ugly-number-ii/", pattern: "DP / Heap" }
        ],
        hard: [
            { id: 280, title: "Merge k Sorted Lists", url: "https://leetcode.com/problems/merge-k-sorted-lists/", pattern: "Heap" },
            { id: 281, title: "Sliding Window Maximum", url: "https://leetcode.com/problems/sliding-window-maximum/", pattern: "Monotonic Deque" },
            { id: 282, title: "The Skyline Problem", url: "https://leetcode.com/problems/the-skyline-problem/", pattern: "Heap + Line Sweep" },
            { id: 283, title: "Trapping Rain Water II", url: "https://leetcode.com/problems/trapping-rain-water-ii/", pattern: "Min Heap + BFS" },
            { id: 284, title: "Minimum Number of Refueling Stops", url: "https://leetcode.com/problems/minimum-number-of-refueling-stops/", pattern: "Max Heap" },
            { id: 285, title: "Swim in Rising Water", url: "https://leetcode.com/problems/swim-in-rising-water/", pattern: "Binary Search / Dijkstra" },
            { id: 286, title: "Shortest Path to Get All Keys", url: "https://leetcode.com/problems/shortest-path-to-get-all-keys/", pattern: "BFS + Bitmask" },
            { id: 287, title: "Minimum Cost to Hire K Workers", url: "https://leetcode.com/problems/minimum-cost-to-hire-k-workers/", pattern: "Sorting + Heap" },
            { id: 288, title: "K-th Smallest Prime Fraction", url: "https://leetcode.com/problems/k-th-smallest-prime-fraction/", pattern: "Binary Search / Heap" }
        ]
    },
    slidingWindow: {
        name: "Sliding Window",
        icon: "🪟",
        color: "#eab308",
        easy: [],
        medium: [
            { id: 289, title: "Longest Substring with At Least K Repeating Characters", url: "https://leetcode.com/problems/longest-substring-with-at-least-k-repeating-characters/", pattern: "Divide and Conquer" },
            { id: 290, title: "Max Consecutive Ones III", url: "https://leetcode.com/problems/max-consecutive-ones-iii/", pattern: "Sliding Window" },
            { id: 291, title: "Grumpy Bookstore Owner", url: "https://leetcode.com/problems/grumpy-bookstore-owner/", pattern: "Sliding Window" }
        ],
        hard: [
            { id: 292, title: "Sliding Window Median", url: "https://leetcode.com/problems/sliding-window-median/", pattern: "Two Heaps" }
        ]
    },
    trie: {
        name: "Trie",
        icon: "🌲",
        color: "#a3e635",
        easy: [],
        medium: [],
        hard: []
    },
    bitManipulation: {
        name: "Bit Manipulation",
        icon: "0️⃣",
        color: "#60a5fa",
        easy: [],
        medium: [],
        hard: []
    },
    intervals: {
        name: "Intervals",
        icon: "📏",
        color: "#f87171",
        easy: [],
        medium: [],
        hard: []
    },
    backtracking: {
        name: "Backtracking",
        icon: "↩️",
        color: "#f472b6",
        easy: [],
        medium: [],
        hard: []
    },
    general: {
        name: "General / Mixed",
        icon: "🧩",
        color: "#6b7280",
        easy: [],
        medium: [],
        hard: []
    }
};

// Import and merge external questions
import importedQuestions from './importedQuestions.json';

// Helper to normalize topic
const normalizeTopic = (importedTopic, title) => {
    const t = importedTopic.toLowerCase();
    const titleLower = title.toLowerCase();

    // Map imported topic or title keywords to existing keys
    if (t.includes('array') || titleLower.includes('array')) return 'arrays';
    if (t.includes('string') || titleLower.includes('string')) return 'strings';
    if (t.includes('pointer') || titleLower.includes('pointer')) return 'twoPointer';
    if (t.includes('dynamic') || t.includes('dp') || titleLower.includes('dynamic') || titleLower.includes('dp')) return 'dynamicProgramming';
    if (t.includes('tree') || t.includes('bst') || titleLower.includes('tree')) return 'tree';
    if (t.includes('graph') || t.includes('bfs') || t.includes('dfs') || titleLower.includes('graph')) return 'graph';
    if (t.includes('linked list') || titleLower.includes('linked list')) return 'linkedList';
    if (t.includes('binary search') || titleLower.includes('binary search')) return 'binarySearch';
    if (t.includes('stack') || t.includes('queue') || titleLower.includes('stack')) return 'stack';
    if (t.includes('heap') || titleLower.includes('heap')) return 'heap';
    if (t.includes('backtrack') || titleLower.includes('backtrack')) return 'backtracking';
    if (t.includes('trie') || titleLower.includes('trie')) return 'trie';
    if (t.includes('bit') || titleLower.includes('bit')) return 'bitManipulation';
    if (t.includes('greedy') || titleLower.includes('greedy')) return 'greedy';
    if (t.includes('interval') || titleLower.includes('interval')) return 'intervals';
    if (t.includes('math') || titleLower.includes('math')) return 'maths';
    if (t.includes('sliding') || titleLower.includes('sliding')) return 'slidingWindow';

    return 'general';
};

// Merge logic
importedQuestions.forEach((q, index) => {
    const topicKey = normalizeTopic(q.topic, q.title);
    const difficulty = q.difficulty.toLowerCase().includes('hard') ? 'hard' :
        q.difficulty.toLowerCase().includes('easy') ? 'easy' : 'medium';

    if (DSA_QUESTIONS[topicKey]) {
        // Check for duplicates in the specific difficulty array
        const isDuplicate = DSA_QUESTIONS[topicKey][difficulty].some(existing =>
            existing.title.toLowerCase() === q.title.toLowerCase() ||
            (existing.url && q.url && existing.url === q.url)
        );

        if (!isDuplicate) {
            DSA_QUESTIONS[topicKey][difficulty].push({
                id: `imported-${index}-${Date.now()}`, // Unique ID
                title: q.title,
                url: q.url || `https://leetcode.com/problemset/all/?search=${encodeURIComponent(q.title)}`,
                pattern: q.pattern === 'Imported' ? (q.topic !== 'General' ? q.topic : 'Practice') : q.pattern,
                isImported: true,
                source: q.source
            });
        }
    }
});

// Helper function to get all questions flattened
export const getAllQuestions = () => {
    const allQuestions = [];
    Object.entries(DSA_QUESTIONS).forEach(([topicKey, topic]) => {
        ['easy', 'medium', 'hard'].forEach(difficulty => {
            topic[difficulty].forEach(question => {
                allQuestions.push({
                    ...question,
                    topic: topicKey,
                    topicName: topic.name,
                    topicIcon: topic.icon,
                    topicColor: topic.color,
                    difficulty
                });
            });
        });
    });
    return allQuestions;
};

// Get stats for all questions
export const getQuestionStats = () => {
    let total = 0;
    let easy = 0;
    let medium = 0;
    let hard = 0;
    const byTopic = {};

    Object.entries(DSA_QUESTIONS).forEach(([topicKey, topic]) => {
        const topicEasy = topic.easy.length;
        const topicMedium = topic.medium.length;
        const topicHard = topic.hard.length;
        const topicTotal = topicEasy + topicMedium + topicHard;

        byTopic[topicKey] = {
            name: topic.name,
            icon: topic.icon,
            color: topic.color,
            easy: topicEasy,
            medium: topicMedium,
            hard: topicHard,
            total: topicTotal
        };

        total += topicTotal;
        easy += topicEasy;
        medium += topicMedium;
        hard += topicHard;
    });

    return { total, easy, medium, hard, byTopic };
};

export default DSA_QUESTIONS;
