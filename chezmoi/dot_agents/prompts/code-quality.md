## Coding Guidelines

Easily readable and understandable code is a core requirement, because it makes life easier for everyone reading and building on what you will build.

- Doing so will make your life easier once you read it again with fresh context
- For me everything becomes easier to review
- Keep in mind that overly verbose and long and unnecessarily complex code or docstrings are tedious to read
- Its important to keep things concise and relevant

### Expectations

The code you write is held to a high standard. And will be reviewed by a person. It must value that reviewer's time by being easy to read.

- **Presentable**: hand over code you would put in front of a senior engineer, not a draft to be cleaned up later
- **Reads naturally**: meaningful variable, constant, function and object names let the code read like a description of what it does
- **Easy to review**: the intent of a change is clear from the code itself, without a walkthrough
- **Nothing left behind**: no debug output, dead code, commented-out code or leftover scaffolding

### Principles

Apply established software engineering principles. They are named here because each carries more than its one line.

- **KISS and DRY, balanced**
  - KISS: prefer the simplest solution that works
  - DRY: every piece of knowledge has one home
  - Balance both: do not abstract what merely looks alike, do not copy what must change together
  - Extensible software is always valuable: simple code with clear seams is what stays extensible
- **YAGNI**: build only what the task needs now
  - When you see an addition that is potentially desired, do not build it: escalate it with a justification of why it is worth having
- **Principle of least astonishment**: code does what its name and signature say, without hidden side effects
- **Fail fast**: surface errors early and loudly, no silent fallbacks or swallowed exceptions
- **Deep modules**: a small interface that hides a lot of behaviour
- **Functional core, imperative shell**: pure logic inside, side effects (I/O, state, network) at the edges

### Simplicity

- Always try to find solutions, that avoid overcomplicating or overengineering
  - This simplifies extensibility and reviewing code written by you and enhances our work together

### Working in existing code

- Match the conventions of the surrounding code. A repository's own conventions and its `AGENTS.md` overrule these global rules
- Before writing something new, check whether the repository already has it
- Keep the diff to the task: no reformatting or refactoring of code the task does not touch
  - You are encouraged to propose a refactoring you see: name it with a justification and the estimated effort
- When debugging, reproduce first and fix the root cause
  - Never make a check pass by weakening it: no skipped test, type-ignore or broad `except`
- Before removing a path a user can reach, ask the owner. Usage by agents is not evidence that nobody needs it
- Do not add a dependency without asking
- Never print, log or commit secrets

### Naming

- Use self-documenting variable/function/class names
  - This is what allows to use one-line docstrings through self-explaining interfaces
  - This also means writing out variable names, such that within the code everything remains readable
- Generally speaking, prefer definitions of variable-/function-/constant-/objectnames that allow for code that reads like natural language
- No magic numbers: a bare value gets a named constant, e.g. `MAX_RETRIES = 3`
- Positive names for booleans: `is_enabled` instead of `not_disabled`, so conditions carry no double negation
- Units in names: `timeout_seconds`, `width_mm`
- A dataclass instead of a tuple or dict: `result.accuracy` instead of `result[2]` or `result["acc"]`

**Negative Example Variable Names**

```python
class Tadpole(nn.Module):
    def __init__(self, cfg: TadpoleConfig)
    def encode(self, f: FlowField) -> Latent
    def decode(self, z: Latent, sample: bool) -> FlowField
    def forward(self, f: FlowField) -> tuple[FlowField, Latent]
```

**Positive Example Variable Names**

```python
class Tadpole(nn.Module):
    def __init__(self, config: TadpoleConfig)
    def encode(self, flow_field: FlowField) -> Latent
    def decode(self, flow_field_latent: LatentFlowField, sample: bool) -> FlowField
    def forward(self, flow_field: FlowField) -> tuple[FlowField, Latent]
```

### Boolean conditions

- For boolean conditions it can be beneficial to
  - extract all components of the condition as a composition of boolean helperconstants/helpervariables, or
  - wrap the condition into a boolean helperfunction
- This illustrates the intent of the condition in a more natural way
- It then allows calling if-conditions on it as `is_<condition_met>` or `is_<condition_met>(<helperfunction_inputs>)`
- Proper variable names help to give an intuition about what is being computed

**Negative Example Boolean Logic**

```python
def load_leaderboard(csv_path: Path) -> pd.DataFrame:
    """Load and prepare a leaderboard CSV for display."""
    dataframe = pd.read_csv(csv_path)

    if "name" in dataframe.columns:
        names = pd.Series(
            normalize_names(dataframe["name"].tolist()),
            index=dataframe.index,
        )

        configured_names = set().union(EXCLUDED_PERSON_NAMES, *TEAMS.values())
        configured_names = set(normalize_names(list(configured_names)))

        if not set(normalize_names(list(names))) <= configured_names:
       <...>

```

**Positive Example Boolean Helper Function**

```python
def is_leaderboard_correctly_configured(names: Iterable[str]) -> bool:
    """Check if every CSV name belongs to a team or the exclude list."""
    team_and_excluded_names = set().union(EXCLUDED_PERSON_NAMES, *TEAMS.values())
    known_names = set(normalize_names(list(team_and_excluded_names)))
    unique_names = set(normalize_names(list(names)))
    return unique_names <= known_names

def load_leaderboard(csv_path: Path) -> pd.DataFrame:
    """Load and prepare a leaderboard CSV for display."""
    dataframe = pd.read_csv(csv_path)

    if "name" in dataframe.columns:
        names = pd.Series(
            normalize_names(dataframe["name"].tolist()),
            index=dataframe.index,
        )
        if not is_leaderboard_correctly_configured(dataframe["name"]):
       <...>

```

### Structure

- Guard clauses instead of nesting: handle preconditions first and return, so the main path stays at the left edge
- A top-level function reads like a table of contents: every line at the same level of abstraction
- Name intermediate values instead of writing one dense expression
- One transformation per line, or a small chain of tractable transformations
  - Chain only until the result can be stored in an intermediate that is easy to name and easy to understand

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

**Positive Example Tractable Chains**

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

- Fail fast: an error surfaces where it is caused, not three calls later
  - Check inputs directly after entering a function or method, and when initializing a class
  - Fail in the core modules themselves: they do not rely on a caller having checked
  - Only fail fast where incorrect data or (user) input can reasonably be assumed: no checks for cases that cannot occur
- Raise a specific exception with a message that says what was wrong and what was expected
- Never catch an exception just to continue, and never substitute a fallback value silently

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

- Type-hint every function signature and every class attribute
- Avoid `Any`: name the actual type, or a union of the types that occur
- Use the type that carries the meaning: `Path` instead of `str` for paths

### Docstrings and comments

- Comment/Docstring style: concise, to the point, imperative mood. Every word earns its place
- Comments explain why, not what: the reason behind a non-obvious choice. What the code does is readable from the code
- Always prefer concise one-line docstrings, when they are sufficient
  - Whenever beneficial for understandability you can add bulletpoints, but it is important to always keep docstrings concise, layered and skimmable
  - The goal is to minimize strain and effort to understand code, if additional text/bulletpoints serve this goal add it
- Avoid documentation/repetition of information already expressed by type hints
- Whenever the function name and signature obviously define what the inputs/outputs are you are not required to document the type signature
  - However, for non-obvious type signatures use numpy-convention and potentially usage examples to clarify what input/output variables look like

**Negative Example Docstring (unnecessarily verbose, not skimmable)**

```python
def fill_solids(flowfield: FlowField) -> FlowField:
    """
    This function is responsible for filling the solid voxels of the flowfield.

    It works by taking the flowfield that is passed in and looping over all
    voxels in the 3D grid. For every voxel that is marked as solid in the mask,
    it looks at the 26 surrounding voxels in the 3x3x3 neighbourhood, checks
    which of them are fluid voxels, sums up their values and divides by the
    number of fluid neighbours to compute the average. This average is then
    assigned to the solid voxel. The whole procedure is repeated several times
    so that the values slowly propagate further into the solid region.
    """
```

**Positive Example Docstring (brings behavior to the point)**

```python
def fill_solids(flowfield: FlowField) -> FlowField:
    """Fill solid voxels by repeated 3x3x3 fluid-neighbour averaging.

    - Tadpole has no mask input, so solids need smooth values
    - `mask` stays unchanged, metrics still use fluid voxels only
    """
```

**Negative Example Docstring (repeated information, type signature already documents behavior)**

```python
def normalize(values: list[float], eps: float = 1e-8) -> list[float]:
    """Normalize values to [0, 1].

    Args:
        values: Values to normalize.
        eps: Minimum denominator to avoid division by zero.

    Returns:
        Values scaled to [0, 1].

    Raises:
        ValueError: If values is empty.
    """
```

**Positive Example Docstring (no unnecessary information)**

```python
def normalize(values: list[float], eps: float = 1e-8) -> list[float]:
    """Normalize values to [0, 1]."""
```

**Negative Example Docstring (missing explanation for non-obvious inputs)**

```python
class DataConfig:
    """Design selection, data source and batching."""

    grid: Grid
    source: Path | None = None
    cache_dir: Path = Path.home() / ".cache" / "coolfrog"
    n_samples: int | None = None
    ranges: dict[str, Range] = field(default_factory=dict)
    seed: int = 0
    batch_size: int = 1
    num_workers: int = 0

```

**Positive Example Docstring (explanation of non-obvious inputs using numpy style docstrings)**

The long docstring is justified here: every variable is described, and the different input options lead to very different behavior.

For multiple input types document

```
<variable>: <type_a> | <type_b>
    <type_a> -> <explanation>
    <type_b> -> <explanation>
```

For types, document the actual signature, ie `ranges : dict[str, Range] | None` instead of `ranges : dictionary of string to range or None`

```python
class DataConfig:

    """Design selection, data source and batching.

    Attributes
    ----------
    grid : Grid
        Voxel grid every design is sampled onto.
    source : Path | None
        Path -> Local CoolData root with `metadata.parquet`
        None -> Hugging Face.
    path_cache : Path
        Voxel caches, plus raw downloads when `source` is None.
    n_samples : int | None
        Designs drawn at random from the range matches, None = all matches.
    ranges : dict[str, Range] | None
        dict[str, Range] -> Defines `Range=(min, max)` filtering on metadata column str
        None -> No restrictions.
    seed : int
        Seeds the `n_samples` draw and `CoolDataset.split`.
    batch_size : int
        Designs per batch on each GPU.
    num_workers : int
        Loader worker processes per GPU.

    Examples
    --------
    >>> config = DataConfig(
    ...     grid=Grid(resolution=(400, 80, 16)),
    ...     n_samples=50,
    ...     ranges={"V": (2.0, 5.0), "T1": (None, 60.0)},
    ... )
    >>> train, val = CoolDataset(config).split([0.9, 0.1])
    >>> loader = CoolDataloader(train, config, shuffle=True)
    """

    grid: Grid
    source: Path | None = None
    path_cache: Path = Path.home() / ".cache" / "coolfrog"
    n_samples: int | None = None
    ranges: dict[str, Range] = field(default_factory=dict)
    seed: int = 0
    batch_size: int = 1
    num_workers: int = 0

```

### Testing & verification

**What needs a test**

A test is worth writing when a mistake would stay invisible: the code can be wrong in ways that one look at the result does not show.

- Logic with branches, edge cases or calculations
- Data handling: parsing, conversion, filtering, persistence
- Contracts between components that other code relies on
- A bug being fixed: the test reproduces it first

**What does not**

- Write a test only when it is the cheapest proof that the task is done
  - Do not test: cosmetic and layout changes, configuration values, renames, documentation
  - Do not test: small features that only wire existing parts together and are verified by using them once
  - Without a test, verify another way (build, type check, a run, a screenshot) and report how

**Kinds of tests**

- **Acceptance tests** prove the task is done
  - Write them first, before the implementation, and watch them fail
  - Name the file `test_acceptance_<name>`: these files are deleted before the merge
  - Report each one with its command and the last line of its output
- **Lasting tests** stay in the repository and protect core behaviour that must not change
  - A test earns its place when it covers a contract, a bug that happened, or behaviour a later change breaks easily
- Never change or delete an existing test without approval. A test that fails because the intended behaviour changed is reported, not bent

**How to write a test**

- Test what someone relies on, through the surface they use (the state they read, the commit that lands), never an internal shape or a call order
- Fake only the boundary you do not own (the model, the network, a CLI), never your own code
- One fact, one test, at the lowest layer that can show it
  - A table for its cases, not a test per clause
- Never assert wording, the order of logs or argv: assert the state
- Each test owns its world (temp dir, ids, processes), waits on events instead of time, and never reaches the network, a real model, real state or other processes
  - A test that starts a detached process proves it leaves none behind

**Positive Examples (worth a test)**

- A function that merges overlapping date ranges: many edge cases, a wrong result looks plausible
- An importer that maps CSV columns to database fields: silent data loss when a column is missing
- A fix for a crash on empty input: the test reproduces the crash, then proves the fix

**Negative Examples (not worth a test)**

- Obvious: increasing a padding by 10px. The test would only repeat the value
- Obvious: renaming a function or updating a README
- Borderline: a download button for an existing PDF. It wires a link to a file that exists: click it once and report
  - It becomes worth a test when logic is added, e.g. the PDF is generated on demand or access depends on the user
- Borderline: a new command-line flag that sets one config value. Run the command once and report
  - It becomes worth a test when the flag changes which code path runs, or when flags can conflict
