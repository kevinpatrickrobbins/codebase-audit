# Antigravity README Generator Skill

A Claude skill that automatically analyzes repositories and generates comprehensive, state-of-the-art README.md files following modern documentation best practices.

## Overview

This skill provides an intelligent workflow for creating professional README documentation. It scans your repository structure, identifies the tech stack, analyzes key files, and generates a complete README with all necessary sections.

## Features

### Intelligent Repository Analysis
- Automatically detects project type (API, CLI tool, library, web app, etc.)
- Identifies programming languages and frameworks
- Discovers dependencies and requirements
- Analyzes project structure and architecture
- Finds configuration requirements and environment variables

### Comprehensive Documentation
- All standard README sections (installation, usage, development, etc.)
- Clear, actionable instructions with copy-pasteable commands
- Concrete code examples and usage scenarios
- Platform-specific notes and troubleshooting
- API documentation for web services
- CLI command documentation for tools

### Modern Best Practices
- Professional, concise writing style
- Progressive information disclosure
- Action-oriented content
- Proper markdown formatting with syntax highlighting
- Focus on getting users started quickly
- Clear structure suitable for all skill levels

## Usage

Simply ask Claude to create a README:

```
"Create a README for my project"
"Generate documentation for this repository"
"I need a README.md for my code"
```

See [USAGE.md](USAGE.md) for detailed examples and advanced usage patterns.

## What Gets Generated

The skill creates README files with sections including:

- **Project description** - Clear explanation of purpose and features
- **Installation** - Step-by-step setup instructions
- **Prerequisites** - Required software and versions
- **Configuration** - Environment variables and settings
- **Usage** - Examples and common use cases
- **Development** - Setup for contributors
- **Testing** - How to run tests
- **API Documentation** - Endpoint descriptions (for APIs)
- **Deployment** - Deployment instructions
- **License** - License information

All sections are adapted to your specific project type.

## Supported Project Types

- **Web APIs** - Express, FastAPI, Django REST, etc.
- **CLI Tools** - Python argparse, Node.js Commander, etc.
- **Libraries** - npm packages, Python packages, etc.
- **Web Applications** - React, Vue, Next.js, etc.
- **Full-stack Apps** - Combined frontend/backend projects
- **Microservices** - Docker-based distributed systems
- **Mobile Apps** - React Native, Flutter, etc.

## Technology Detection

Automatically identifies:
- **JavaScript/TypeScript** - Node.js, npm, yarn, pnpm
- **Python** - pip, requirements.txt, setup.py
- **Rust** - Cargo
- **Go** - go.mod
- **Java** - Maven, Gradle
- **Docker** - Dockerfiles, docker-compose
- **CI/CD** - GitHub Actions, GitLab CI, etc.

## Example Output

For a Node.js Express API, generates:

```markdown
# My Express API

A RESTful API built with Express.js for managing tasks and user data.

## Features

- RESTful API endpoints for CRUD operations
- MongoDB integration with Mongoose
- JWT authentication
- Input validation and error handling
- Comprehensive test coverage

## Prerequisites

- Node.js 16.x or higher
- MongoDB 5.x or higher
- npm or yarn

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/username/my-api.git
   cd my-api
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

## Usage

Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

...
```

## Skill Structure

```
antigravity-readme/
├── SKILL.md           # Main skill instructions
├── USAGE.md           # Detailed usage guide
├── LICENSE.txt        # MIT License
├── README.md          # This file
└── evals/
    ├── evals.json     # Test cases
    └── files/         # Sample files for testing
```

## Development

### Running Evaluations

Use the skill-creator to test:

```
"Test the antigravity-readme skill with the eval cases"
"Run benchmarks on the README generation skill"
```

### Adding Test Cases

Add new evaluation scenarios to `evals/evals.json`:

```json
{
  "prompt": "Your test prompt",
  "expectations": [
    "Expected behavior 1",
    "Expected behavior 2"
  ]
}
```

## How It Works

1. **Discovery Phase**
   - Locates repository path
   - Scans directory structure
   - Identifies package/dependency files
   - Reads configuration files

2. **Analysis Phase**
   - Determines project type
   - Identifies tech stack
   - Extracts project metadata
   - Analyzes source code structure

3. **Generation Phase**
   - Creates appropriate sections
   - Generates examples
   - Formats with markdown
   - Writes README.md to repository root

4. **Validation Phase**
   - Verifies file creation
   - Checks formatting
   - Offers customization

## Customization

After generation, users can request:
- Additional sections
- Modified examples
- Different formatting
- Related documentation files (CONTRIBUTING.md, etc.)

## Tips for Best Results

- Upload complete project files for accurate analysis
- Specify unique features or requirements
- Mention target audience (developers, end-users, etc.)
- Provide context about the project's purpose

## Limitations

- Cannot analyze very large repositories (>10k files) completely
- May need clarification for highly specialized projects
- Binary files are not analyzed in detail
- Some framework-specific features may need manual addition

## Contributing

This skill can be improved by:
- Adding support for more frameworks and languages
- Enhancing section templates
- Improving code example generation
- Adding more evaluation cases

## License

MIT License - see [LICENSE.txt](LICENSE.txt)

## Related Skills

- **doc-coauthoring** - For comprehensive technical documentation
- **skill-creator** - For creating and testing skills
- **mcp-builder** - For creating MCP servers with documentation

## Support

For issues or improvements, provide feedback on the generated README and request specific changes. The skill iterates based on your needs.
