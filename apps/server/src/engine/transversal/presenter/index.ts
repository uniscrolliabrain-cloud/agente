import type { InterlocutorPresenter } from "../ports.ts";
export class DeterministicInterlocutorPresenter implements InterlocutorPresenter {
  present(_input: Parameters<InterlocutorPresenter["present"]>[0]): ReturnType<InterlocutorPresenter["present"]> {
    throw Error("NOT_IMPLEMENTED");
  }
  toAgUi(_presentation: Parameters<InterlocutorPresenter["toAgUi"]>[0]): ReturnType<InterlocutorPresenter["toAgUi"]> {
    throw Error("NOT_IMPLEMENTED");
  }
}
