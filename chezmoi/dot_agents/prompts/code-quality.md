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

### Naming

- Use self-documenting variable/function/class names
  - This is what allows to use one-line docstrings through self-explaining interfaces
  - This also means writing out variable names, such that within the code everything remains readable
- Generally speaking, prefer definitions of variable-/function-/constant-/objectnames that allow for code that reads like natural language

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

### Docstrings and comments

- Comment/Docstring style: concise, to the point, imperative mood. Every word earns its place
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

### Testing

- A coding agent writes the tests for its own task, of two kinds:
  - **Acceptance tests** prove the task is done. They live outside the repository tree (the run's scratch directory or a temp dir) and never reach a commit
  - **Lasting tests** stay in the repository. A test earns its place when it covers a contract, a bug that happened, or behaviour a later change breaks easily. Tests of wiring or of a framework do not
- Before finishing: move every acceptance test that earns a place to the lasting tests, delete the rest, and report each acceptance command with the last line of its output
- Never change or delete an existing test without approval (from the supervisor as a subagent, else from the user). A test that fails because the intended behaviour changed is reported, not bent
- Tests that need a model run use the cheapest model that shows the behaviour, a trivial task and as few runs as possible
