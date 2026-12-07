# 91. Panel API rules

- Event setup allocates the first free seat and accepts judge changes during judging. Removal checks all submitted ballots and clears unsubmitted drafts in the same transaction.
- Setup responses carry submitted ballot counts across all teams and active teams for each judge.
- Opening and closing judging use the live assignment count. Results project the ranked average and judge reads return the live panel size.
