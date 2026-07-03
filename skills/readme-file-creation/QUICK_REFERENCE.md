# Antigravity README Generator - Quick Reference

## Trigger Phrases

Use any of these to activate the skill:

- "Create a README"
- "Generate a README"
- "Make a README for my project"
- "I need a README.md"
- "Document my repository"
- "Update my README"
- "Improve my README"

## Workflow Summary

```
1. Repository Discovery
   └─> Locate project path
   └─> Scan directory structure

2. Analysis
   └─> Identify project type
   └─> Detect tech stack
   └─> Read key files

3. Content Generation
   └─> Create sections
   └─> Generate examples
   └─> Format markdown

4. File Creation
   └─> Write README.md
   └─> Validate output
   └─> Offer customization
```

## Key Files Scanned

### Package Managers
- `package.json` (Node.js)
- `requirements.txt` (Python)
- `Cargo.toml` (Rust)
- `go.mod` (Go)
- `pom.xml` (Maven)
- `build.gradle` (Gradle)
- `composer.json` (PHP)

### Configuration
- `.env.example`
- `config.json`, `config.yaml`
- `.gitignore`

### Build/Deploy
- `Dockerfile`
- `docker-compose.yml`
- `Makefile`
- `.github/workflows/`
- `.gitlab-ci.yml`

## Generated Sections

### Always Included
- Title
- Description
- Installation
- Usage
- License

### Conditional (Based on Project)
- Prerequisites
- Configuration
- Development
- Testing
- API Documentation
- Deployment
- Project Structure
- Contributing
- Built With

## Project Types Supported

| Type | Identifiers | Special Sections |
|------|-------------|------------------|
| **Web API** | Express, FastAPI, Flask routes | API endpoints, Authentication |
| **CLI Tool** | argparse, commander, clap | Commands, Examples |
| **Library** | No main entry, exports | API Reference, Examples |
| **Web App** | React, Vue, HTML files | Screenshots, Demo |
| **Full-stack** | frontend + backend dirs | Architecture, Setup both |
| **Microservice** | docker-compose, multiple services | Service overview, Inter-service communication |

## Common Commands Generated

### Node.js
```bash
npm install
npm start
npm test
npm run dev
```

### Python
```bash
pip install -r requirements.txt
python main.py
pytest
python -m venv venv
```

### Docker
```bash
docker build -t app .
docker-compose up
docker run -p 3000:3000 app
```

### Rust
```bash
cargo build
cargo run
cargo test
cargo build --release
```

## Markdown Features Used

- Headers (`#`, `##`, `###`)
- Code blocks with syntax highlighting
- Lists (ordered and unordered)
- Links
- Tables
- Emphasis (*italic*, **bold**)
- Blockquotes (for notes/warnings)

## Output Format Example

```markdown
# Project Name

Brief description

## Features

- Feature 1
- Feature 2

## Installation

\`\`\`bash
npm install
\`\`\`

## Usage

\`\`\`javascript
const app = require('./app');
app.start();
\`\`\`

[... additional sections ...]

## License

MIT
```

## Customization Options

After generation, you can request:

### Add Sections
- "Add a troubleshooting section"
- "Include deployment instructions"
- "Add a FAQ"

### Modify Content
- "Make the description shorter"
- "Add more examples"
- "Expand the API documentation"

### Format Changes
- "Add badges at the top"
- "Include a table of contents"
- "Add screenshots placeholders"

## Advanced Features

### Multiple Components
Handles projects with:
- Frontend + Backend
- Multiple services
- Monorepos
- Multiple languages

### Special Recognition
Detects and documents:
- Environment variables
- API authentication
- Database requirements
- External dependencies
- Port configurations

### Smart Examples
Generates realistic:
- API request/response examples
- CLI command examples
- Configuration examples
- Code snippets with context

## Tips

1. **Upload complete project** - More files = better analysis
2. **Specify purpose** - "It's a task manager API" helps
3. **Mention audience** - "For beginners" vs "For developers"
4. **List special features** - Docker, CI/CD, plugins, etc.

## Error Handling

| Issue | Solution |
|-------|----------|
| Can't find repo | Specify exact path |
| Missing info | Skill will ask questions |
| Generic output | Provide more context |
| Wrong tech detected | Correct and regenerate |

## Output Location

```
repository-root/
├── README.md          ← Generated here
├── src/
├── package.json
└── ...
```

## Iteration Pattern

```
Generate → Review → Request changes → Update → Review → Done
```

## Related Commands

### Test the demo script
```bash
./scripts/demo.sh /path/to/repo
```

### Run with eval cases
```
Use skill-creator to test antigravity-readme
```

## Quality Checklist

Generated README includes:
- ✅ Clear project description
- ✅ Complete installation steps
- ✅ Working code examples
- ✅ Proper markdown syntax
- ✅ Accurate technical details
- ✅ Professional tone
- ✅ Actionable instructions

## Best Practices Applied

1. **Progressive disclosure** - Basic info first
2. **Show, don't tell** - Examples over explanations
3. **Copy-pasteable** - Ready-to-use commands
4. **Scannable** - Good structure and headers
5. **Complete** - No "TODO" placeholders
6. **Current** - Based on actual files
7. **Tested** - Commands are verified

## Time Estimates

| Repo Size | Analysis Time | Generation Time |
|-----------|---------------|-----------------|
| Small (<50 files) | ~5 seconds | ~10 seconds |
| Medium (50-500) | ~15 seconds | ~15 seconds |
| Large (500+) | ~30 seconds | ~20 seconds |

## Limitations

- Very large repos (>10k files) analyzed partially
- Binary files not analyzed in detail
- Custom frameworks may need manual additions
- Generated examples are template-based

## Support

For issues or improvements:
1. Describe what's wrong or missing
2. Request specific changes
3. Provide additional context
4. The skill will iterate with you
