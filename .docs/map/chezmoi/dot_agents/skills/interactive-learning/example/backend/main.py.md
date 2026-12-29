# `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py`

Local FastAPI app serving an exact analytic field decomposition toy.

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/example/backend/`](../backend.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`DecompositionRequest`](#interface-DecompositionRequest) | class | ×0 | ×0 | Strength of the potential and rotation parts. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:24-30` |
| [`DecompositionResponse`](#interface-DecompositionResponse) | class | ×0 | ×0 | Sampled fields with their exact divergence and curl. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:46-53` |
| [`GRID_SIZE`](#interface-GRID_SIZE) | constant | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:8` |
| [`Health`](#interface-Health) | class | ×0 | ×0 | Liveness status. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:56-59` |
| [`Point`](#interface-Point) | class | ×0 | ×0 | Field components at one grid point. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:33-43` |
| [`STEP`](#interface-STEP) | constant | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:9` |
| [`app`](#interface-app) | constant | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:11` |
| [`decomposition`](#interface-decomposition) | function | ×0 | ×0 | Sample F = a(x, y) + b(-y, x) on a 9x9 grid over [-1, 1]. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:69-93` |
| [`health`](#interface-health) | function | ×0 | ×0 | Report that the server is running. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:63-65` |
| [`validation_error`](#interface-validation_error) | function | ×0 | ×0 | Return validation details without echoing potentially nonfinite input. | `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:15-21` |

<a id="interface-DecompositionRequest"></a>

**`DecompositionRequest`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:24-30` · class · ×0 files · ×0 uses

```python
class DecompositionRequest(BaseModel)
```

Strength of the potential and rotation parts.

<a id="interface-DecompositionResponse"></a>

**`DecompositionResponse`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:46-53` · class · ×0 files · ×0 uses

```python
class DecompositionResponse(BaseModel)
```

Sampled fields with their exact divergence and curl.

<a id="interface-GRID_SIZE"></a>

**`GRID_SIZE`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:8` · constant · ×0 files · ×0 uses

```python
GRID_SIZE
```

<a id="interface-Health"></a>

**`Health`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:56-59` · class · ×0 files · ×0 uses

```python
class Health(BaseModel)
```

Liveness status.

<a id="interface-Point"></a>

**`Point`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:33-43` · class · ×0 files · ×0 uses

```python
class Point(BaseModel)
```

Field components at one grid point.

<a id="interface-STEP"></a>

**`STEP`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:9` · constant · ×0 files · ×0 uses

```python
STEP
```

<a id="interface-app"></a>

**`app`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:11` · constant · ×0 files · ×0 uses

```python
app
```

<a id="interface-decomposition"></a>

**`decomposition`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:69-93` · function · ×0 files · ×0 uses

```python
def decomposition(req: DecompositionRequest) -> DecompositionResponse
```

Sample F = a(x, y) + b(-y, x) on a 9x9 grid over [-1, 1].

<a id="interface-health"></a>

**`health`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:63-65` · function · ×0 files · ×0 uses

```python
def health() -> Health
```

Report that the server is running.

<a id="interface-validation_error"></a>

**`validation_error`** · `chezmoi/dot_agents/skills/interactive-learning/example/backend/main.py:15-21` · function · ×0 files · ×0 uses

```python
async def validation_error(_request, exception: RequestValidationError) -> JSONResponse
```

Return validation details without echoing potentially nonfinite input.
