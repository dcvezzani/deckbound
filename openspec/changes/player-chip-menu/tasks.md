# Tasks

## 1. Player menu

- [x] 1.1 Replace the turn sheet with a player menu opened by holding a chip in either mode (see side / back to mine, Show hand, Make it their turn with confirmation or I'm done, Switch the phone on a shared phone, Who's playing on one's own chip; spectators only viewing); verify an e2e scenario opens Sally's menu in turn-based mode and makes it her turn
- [x] 1.2 Remove the header Switch button and switch from the menu (pass cover, then that person's view); update `e2e/shared-phone.spec.ts` to switch to Sally and back through chips; verify it passes
- [x] 1.3 Update existing e2e scenarios that hold a chip for turns; verify `npm run test:e2e` passes

## Workflow follow-up

- Archive the change after it is deployed and checked.
