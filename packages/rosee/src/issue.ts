/** Something wrong with one setting: `setting` is its path in `Settings`,
 *  such as `job.step`, and `message` says what it must be. */
export interface Issue<Path extends string> {
  setting: Path;
  message: string;
}
