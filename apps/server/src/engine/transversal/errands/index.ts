import type { ErrandService } from "../ports.ts";

export class TransversalErrandService implements ErrandService {
  async propose(..._args: Parameters<ErrandService["propose"]>): ReturnType<ErrandService["propose"]> {
    throw Error("NOT_IMPLEMENTED");
  }
  async read(..._args: Parameters<ErrandService["read"]>): ReturnType<ErrandService["read"]> {
    throw Error("NOT_IMPLEMENTED");
  }
  async listForThread(..._args: Parameters<ErrandService["listForThread"]>): ReturnType<ErrandService["listForThread"]> {
    throw Error("NOT_IMPLEMENTED");
  }
}
