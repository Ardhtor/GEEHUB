# Geo-Anchored Local Cyberspace

A locality-first runtime for a persistent digital world anchored to a physical region.

## v0.1 production boundary

The local machine is authoritative for world state. Network services are optional consumers behind an explicit export boundary.

```text
physical region
      |
      v
local world database
      |
      +--> events
      +--> nodes
      +--> relationships
      +--> environment
                |
                v
          context engine
                |
                v
              agent
                |
                v
           output gate
            /       \
         local    network
```

## Core records

- **Node**: person, place, object, agent, or other entity.
- **Event**: timestamped activity or environmental observation.
- **Relationship**: typed edge between nodes.
- **Context projection**: the subset of local state an agent is permitted to consume.

Every record can carry locality, provenance, sensitivity, permissions, and retention metadata.

## Design rule

Sensitive or intimate activity is representable as local data without making remote publication a prerequisite. Output restrictions belong at the presentation/transmission boundary rather than being baked into the underlying data model.

The initial implementation is intentionally storage-and-schema first. Environmental feeds, richer geographic models, additional agents, and transformation systems can be added without changing the locality boundary.

## Hexagonal spatial layer

The spatial layer uses pointy-top axial hex coordinates. A location may retain
its continuous world coordinates while also carrying a discrete hex address:

```json
{
  "coordinate_authority": "world",
  "hex_grid_id": "tractus-world-01",
  "world_coordinates": { "x": 0.42, "z": 0.18 },
  "hex": {
    "q": 7,
    "r": -2,
    "coordinate_system": "pointy-top-axial",
    "grid_id": "tractus-world-01",
    "hex_size": 6
  }
}
```

World coordinates remain authoritative for physical placement and rendering.
Axial coordinates provide stable discrete neighbourhoods, cell occupancy, and
hex distance for simulation and routing. The projection is a derived index;
it must not overwrite source coordinates. Multiple nodes may occupy one cell.
The grid identifier and hex size are explicit so independently generated
regions cannot silently mix incompatible grids.

The implementation is in `hex-grid.js`. Its projection, conversion,
neighbour, distance, and region-index functions are pure; persistence and
renderer integration belong to the world runtime that consumes this layer.
