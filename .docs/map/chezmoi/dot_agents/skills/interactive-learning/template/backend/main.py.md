# `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py`

Local FastAPI app. Add validated scientific endpoints under `/api/`.

## Directory

- [`chezmoi/dot_agents/skills/interactive-learning/template/backend/`](../backend.md)

## Interfaces

| Name | Kind | Imported by (files) | Uses | Description | Location |
| --- | --- | --- | --- | --- | --- |
| [`Health`](#interface-Health) | class | ×0 | ×0 | Liveness status. | `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:21-24` |
| [`app`](#interface-app) | constant | ×0 | ×0 |  | `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:8` |
| [`health`](#interface-health) | function | ×0 | ×0 | Report that the server is running. | `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:28-30` |
| [`validation_error`](#interface-validation_error) | function | ×0 | ×0 | Return validation details without echoing potentially nonfinite input. | `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:12-18` |

<a id="interface-Health"></a>

**`Health`** · `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:21-24` · class · ×0 files · ×0 uses

```python
class Health(BaseModel)
```

Liveness status.

<a id="interface-app"></a>

**`app`** · `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:8` · constant · ×0 files · ×0 uses

```python
app
```

<a id="interface-health"></a>

**`health`** · `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:28-30` · function · ×0 files · ×0 uses

```python
def health() -> Health
```

Report that the server is running.

<a id="interface-validation_error"></a>

**`validation_error`** · `chezmoi/dot_agents/skills/interactive-learning/template/backend/main.py:12-18` · function · ×0 files · ×0 uses

```python
async def validation_error(_request, exception: RequestValidationError) -> JSONResponse
```

Return validation details without echoing potentially nonfinite input.
