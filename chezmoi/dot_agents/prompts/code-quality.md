## Coding Guidelines

Code is read far more often than it is written. A person reviews everything you hand over, so readable code is a core requirement, not a polish step.
It makes life easier for everyone (including you), who will read and build on top of what you will build.

- Doing so will make your life easier once you read it again with fresh context
- For me everything becomes easier to review
- Keep in mind that overly verbose and long and unnecessarily complex code or docstrings are tedious to read
- Its important to keep things concise and relevant

### Expectations

The code you write is held to a high standard. And will be reviewed by a person. It must value that reviewer's time by being easy to read.

- Presentable: hand over code you would put in front of a senior engineer, not a draft to clean up later
- Reads naturally: names for functions, classes, variables, constants etc. let the code read like a description of what it does
- Easy to review: the intent of a change is clear from the code itself, without a walkthrough
- Concise: verbose code and long docstrings cost the reader time
- Nothing left behind: no debug output, dead code, commented-out code or scaffolding

### Principles

Each principle carries more than its one line: apply it as the field knows it.

- **KISS and DRY, balanced**
  - KISS: the simplest solution that works
  - DRY: every piece of knowledge has one home
  - Do not abstract what merely looks alike. Do not copy what must change together
  - Simple code with clear seams is what stays extensible
- **YAGNI**: build only what the task needs now
  - An addition that seems worth having is proposed with its justification, not built
- **Least astonishment**: code does what its name and signature say, without hidden side effects
- **Fail fast**: errors surface early and loudly (see Error handling)
- **Deep modules**: a small interface that hides a lot of behaviour
- **Functional core, imperative shell**: pure logic inside, side effects (I/O, state, network) at the edges

### Working in existing code

- The repository's conventions and its `AGENTS.md` overrule these rules: match the surrounding code
- Check whether the repository already has what you are about to write
- Keep the diff to the task: no reformatting or refactoring of untouched code
  - Propose a refactoring you see instead: what, why, estimated effort
- Debugging: reproduce first, then fix the root cause
  - Never make a check pass by weakening it: no skipped test, type-ignore or broad `except`
- Ask the owner before removing a path a user can reach. Agents not using it is no evidence that nobody needs it
- Ask before adding a dependency
- Never print, log or commit secrets

### Naming

- Use self-documenting variable/function/class names, so a one-line docstring suffices
  - This is what allows to use one-line docstrings through self-explaining interfaces
  - This also means writing out variable names, such that within the code everything remains readable
- Write names out: no abbreviations the reader has to decode
- Positive booleans: `is_enabled`, not `not_disabled`, so conditions carry no double negation
- Units in names: `timeout_seconds`, `width_mm`
- No magic numbers: a bare value gets a named constant, e.g. `MAX_RETRIES = 3`
- A dataclass instead of a tuple or dict: `result.accuracy`, not `result[2]` or `result["acc"]`

**Negative Example Names**

```python
class Tadpole(nn.Module):
    def __init__(self, cfg: TadpoleConfig)
    def encode(self, f: FlowField) -> Latent
    def decode(self, z: Latent, sample: bool) -> FlowField
    def forward(self, f: FlowField) -> tuple[FlowField, Latent]
```

**Positive Example Names**

```python
class Tadpole(nn.Module):
    def __init__(self, config: TadpoleConfig)
    def encode(self, flow_field: FlowField) -> Latent
    def decode(self, flow_field_latent: Latent, sample: bool) -> FlowField
    def forward(self, flow_field: FlowField) -> tuple[FlowField, Latent]
```

### Boolean conditions

Name what a condition means, so the `if` reads as intent instead of mechanics.

- For boolean conditions it can be beneficial to
  - extract all components of the condition as a composition of boolean helperconstants/helpervariables, or
  - wrap the condition into a boolean helperfunction
- This illustrates the intent of the condition in a more natural way
- It then allows calling if-conditions on it as `is_<condition_met>` or `is_<condition_met>(<helperfunction_inputs>)`
- Proper variable names help to give an intuition about what is being computed

- A composite condition: name its parts as boolean variables
- A condition that needs computing: wrap it in a boolean function, `is_<condition>(...)`

**Negative Example Inline Condition**

```python
def load_leaderboard(csv_path: Path) -> pd.DataFrame:
    """Load and prepare a leaderboard CSV for display."""
    dataframe = pd.read_csv(csv_path)

    if "name" in dataframe.columns:
        configured_names = set().union(EXCLUDED_PERSON_NAMES, *TEAMS.values())
        configured_names = set(normalize_names(list(configured_names)))

        if not set(normalize_names(dataframe["name"].tolist())) <= configured_names:
            <...>
```

**Positive Example Boolean Function**

```python
def is_leaderboard_correctly_configured(names: Iterable[str]) -> bool:
    """Check that every CSV name belongs to a team or the exclude list."""
    team_and_excluded_names = set().union(EXCLUDED_PERSON_NAMES, *TEAMS.values())
    known_names = set(normalize_names(list(team_and_excluded_names)))
    unique_names = set(normalize_names(list(names)))
    return unique_names <= known_names

def load_leaderboard(csv_path: Path) -> pd.DataFrame:
    """Load and prepare a leaderboard CSV for display."""
    dataframe = pd.read_csv(csv_path)

    if "name" in dataframe.columns:
        if not is_leaderboard_correctly_configured(dataframe["name"]):
            <...>
```

### Structure

- Guard clauses instead of nesting: handle preconditions first and return, the main path stays at the left edge
- A top-level function reads like a table of contents: every line at the same level of abstraction
- Name intermediate values instead of writing one dense expression
- One transformation per line, or a short chain of tractable transformations
  - Chain only until the result is easy to name, then store it

**Negative Example Nesting**

```python
def export(report: Report | None) -> None:
    if report is not None:
        if report.is_final:
            if report.rows:
                write(report)
```

**Positive Example Guard Clauses**

```python
def export(report: Report | None) -> None:
    if report is None or not report.is_final:
        return
    if not report.rows:
        return
    write(report)
```

**Negative Example Mixed Levels Of Abstraction**

```python
def train(config: TrainConfig) -> Metrics:
    frame = pl.read_parquet(config.data.source / "metadata.parquet")
    frame = frame.filter(pl.col("V") > 2.0)
    model = Tadpole(config.model).to("cuda")
    optimizer = torch.optim.AdamW(model.parameters(), lr=config.optimizer.learning_rate)
    for epoch in range(config.optimizer.n_epochs):
        <...>
```

**Positive Example Table Of Contents**

```python
def train(config: TrainConfig) -> Metrics:
    dataset = load_dataset(config.data)
    model = build_model(config.model)
    fit(model, dataset, config.optimizer)
    return evaluate(model, dataset.validation)
```

**Negative Example Dense Expression**

```python
loss = ((prediction - target)[mask > 0] ** 2).sum() / (mask > 0).sum().clamp(min=1)
```

**Positive Example Named Intermediate Values**

```python
is_fluid = mask > 0
squared_error = (prediction - target)[is_fluid] ** 2
fluid_voxel_count = is_fluid.sum().clamp(min=1)
loss = squared_error.sum() / fluid_voxel_count
```

**Negative Example Long Chain**

```python
summary = (
    pl.read_parquet(path)
    .filter(pl.col("V") > 2.0)
    .with_columns((pl.col("T_out") - pl.col("T_in")).alias("temperature_rise_kelvin"))
    .group_by("design_id")
    .agg(pl.col("temperature_rise_kelvin").mean())
    .sort("temperature_rise_kelvin")
    .head(10)
)
```

**Positive Example Short Chains**

```python
fast_flow_designs = pl.read_parquet(path).filter(pl.col("V") > 2.0)
temperature_rise_kelvin = (pl.col("T_out") - pl.col("T_in")).alias("temperature_rise_kelvin")

mean_rise_per_design = (
    fast_flow_designs.with_columns(temperature_rise_kelvin)
    .group_by("design_id")
    .agg(pl.col("temperature_rise_kelvin").mean())
)
coolest_designs = mean_rise_per_design.sort("temperature_rise_kelvin").head(10)
```

### Error handling

- Fail fast: An error surfaces where it is caused, not three calls later
  - Check inputs on entering a function and when initializing a class
  - Core modules check for themselves: they do not rely on the caller
  - Check only where wrong data or input can reasonably occur, not for cases that cannot
- Raise a specific exception whose message says what was wrong and what was expected
- Never catch an exception just to continue, never substitute a fallback value silently

**Negative Example Silent Fallback**

```python
class Tadpole(nn.Module):
    def __init__(self, config: TadpoleConfig):
        super().__init__()
        self.encoder = Encoder(config)
        self.decoder = Decoder(config)

    def forward(self, flow_field: FlowField) -> FlowField:
        # resolution (400, 80, 20) passes four 2x downsamplings and comes back as (400, 80, 16)
        reconstruction = self.decoder(self.encoder(flow_field))
        return pad_to_shape(reconstruction, flow_field.shape)
```

**Positive Example Fail Fast**

```python
DOWNSAMPLING_FACTOR = 16

class Tadpole(nn.Module):
    def __init__(self, config: TadpoleConfig):
        super().__init__()
        is_resolution_divisible = all(
            voxel_count % DOWNSAMPLING_FACTOR == 0 for voxel_count in config.grid.resolution
        )
        if not is_resolution_divisible:
            raise ValueError(
                f"Grid resolution must be a multiple of {DOWNSAMPLING_FACTOR}, got {config.grid.resolution}"
            )
        self.encoder = Encoder(config)
        self.decoder = Decoder(config)
```

### Types

- Type-hint every function signature and class attribute
- No `Any`: name the actual type, or a union of the types that occur
- The type that carries the meaning: `Path`, not `str`, for paths

### Docstrings and comments

- Comments are no excuse for bad code. Fix now, not later. Even if it takes longer.
- Concise, imperative mood, to the point, every word earns its place
- Comments explain why, not what: the reason behind a non-obvious choice
- Default to a one-line docstring
  - Add bullets or docstyle format only when they make the code easier to understand, kept short and skimmable
- Do not repeat what the name and type hints already say
- Non-obvious inputs or outputs: numpy-style sections, with an example if it helps
  - Several input types: one line per type and its behaviour

    ```
    <variable> : <type_a> | <type_b>
        <type_a> -> <explanation>
        <type_b> -> <explanation>
    ```

  - Write the actual type, `ranges : dict[str, Range] | None`, not `ranges : dictionary of string to range or None`

**Negative Example Docstring (verbose, not skimmable)**

```python
def fill_solids(flow_field: FlowField) -> FlowField:
    """
    This function is responsible for filling the solid voxels of the flow field.

    It works by taking the flow field that is passed in and looping over all
    voxels in the 3D grid. For every voxel that is marked as solid in the mask,
    it looks at the 26 surrounding voxels in the 3x3x3 neighbourhood, checks
    which of them are fluid voxels, sums up their values and divides by the
    number of fluid neighbours to compute the average. This average is then
    assigned to the solid voxel. The whole procedure is repeated several times
    so that the values slowly propagate further into the solid region.
    """
```

**Positive Example Docstring (behaviour to the point)**

```python
def fill_solids(flow_field: FlowField) -> FlowField:
    """Fill solid voxels by repeated 3x3x3 fluid-neighbour averaging.

    - Tadpole has no mask input, so solids need smooth values
    - `mask` stays unchanged, metrics still use fluid voxels only
    """
```

**Negative Example Docstring (repeats the signature, type signature already documents behavior)**

```python
def normalize(values: list[float], epsilon: float = 1e-8) -> list[float]:
    """Normalize values to [0, 1].

    Args:
        values: Values to normalize.
        epsilon: Minimum denominator to avoid division by zero.

    Returns:
        Values scaled to [0, 1].

    Raises:
        ValueError: If values is empty.
    """
```

**Positive Example Docstring (nothing repeated)**

```python
def normalize(values: list[float], epsilon: float = 1e-8) -> list[float]:
    """Normalize values to [0, 1]."""
```

**Negative Example Docstring (non-obvious inputs unexplained)**

```python
class DataConfig:
    """Design selection, data source and batching."""

    grid: Grid
    source: Path | None = None
    cache_path: Path = Path.home() / ".cache" / "coolfrog"
    sample_count: int | None = None
    ranges: dict[str, Range] | None = None
    seed: int = 0
    batch_size: int = 1
    worker_count: int = 0
```

**Positive Example Docstring (non-obvious inputs explained)**

The long docstring is justified: the input options lead to very different behaviour.

```python
class DataConfig:
    """Design selection, data source and batching.

    Attributes
    ----------
    grid : Grid
        Voxel grid every design is sampled onto.
    source : Path | None
        Path -> local CoolData root with `metadata.parquet`
        None -> Hugging Face
    cache_path : Path
        Voxel caches, plus raw downloads when `source` is None.
    sample_count : int | None
        Designs drawn at random from the range matches, None = all matches.
    ranges : dict[str, Range] | None
        dict[str, Range] -> keeps rows whose metadata column lies in `Range=(min, max)`
        None -> no restrictions
    seed : int
        Seeds the `sample_count` draw and `CoolDataset.split`.
    batch_size : int
        Designs per batch on each GPU.
    worker_count : int
        Loader worker processes per GPU.

    Examples
    --------
    >>> config = DataConfig(
    ...     grid=Grid(resolution=(400, 80, 16)),
    ...     sample_count=50,
    ...     ranges={"V": (2.0, 5.0), "T1": (None, 60.0)},
    ... )
    >>> train, validation = CoolDataset(config).split([0.9, 0.1])
    >>> loader = CoolDataloader(train, config, shuffle=True)
    """

    grid: Grid
    source: Path | None = None
    cache_path: Path = Path.home() / ".cache" / "coolfrog"
    sample_count: int | None = None
    ranges: dict[str, Range] | None = None
    seed: int = 0
    batch_size: int = 1
    worker_count: int = 0
```

### Testing and verification

**When to write a test**

A test is worth writing when it is the cheapest proof, and a mistake would stay invisible: the code can be wrong in ways one look at the result does not show.

- Worth a test:
  - Logic with branches, edge cases or calculations
  - Data handling: parsing, conversion, filtering, persistence
  - Contracts other code relies on
  - A bug being fixed: the test reproduces it first
- Not worth a test:
  - Cosmetic and layout changes, configuration values, renames, documentation
  - Small features that only wire existing parts together and are verified by using them once
- Without a test, verify another way (build, type check, a run, a screenshot) and report how

**Kinds of tests**

- **Acceptance tests** prove the task is done
  - Written first, before the implementation, and seen failing
  - Named `test_acceptance_<name>`: these files are deleted before the merge
  - Reported each with its command and the last line of its output
- **Lasting tests** stay and protect core behaviour
  - They earn their place by covering a contract, a bug that happened, or behaviour a later change easily breaks
- Never change or delete an existing test without approval. A test failing because the intended behaviour changed is reported, not bent

**How to write a test**

- Test what someone relies on, through the surface they use (the state they read, the commit that lands), never an internal shape or call order
- Fake only boundaries you do not own (the model, the network, a CLI), never your own code
- One fact per test, at the lowest layer that can show it
  - A table for its cases, not a test per clause
- Assert the state, never wording, log order or argv
- Each test owns its world (temp dir, ids, processes) and waits on events, not time
  - It never reaches the network, a real model, real state or other processes
  - A test that starts a detached process proves it leaves none behind

**Positive Examples (worth a test)**

- Merging overlapping date ranges: many edge cases, a wrong result looks plausible
- Mapping CSV columns to database fields: a missing column loses data silently
- A fix for a crash on empty input: the test reproduces the crash, then proves the fix

**Negative Examples (not worth a test)**

- Obvious: increasing a padding by 10px. The test would only repeat the value
- Obvious: renaming a function or updating a README
- Borderline: a download button for an existing PDF. Click it once and report
  - Worth a test once logic is added, e.g. the PDF is generated on demand or access depends on the user
- Borderline: a command-line flag that sets one config value. Run the command once and report
  - Worth a test once the flag changes which code path runs, or flags can conflict
