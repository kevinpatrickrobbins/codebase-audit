# Antigravity README Generator - Usage Guide

## Overview

The Antigravity README skill automatically analyzes your repository and generates a comprehensive, state-of-the-art README.md file following modern documentation best practices.

## How to Use

### Basic Usage

Simply ask Claude to create a README for your repository:

```
"Create a README for my project"
"Generate a README for this repo"
"I need documentation for my repository"
"Make me a professional README"
```

### With Specific Path

If your repository is at a specific location:

```
"Create a README for the repo at /path/to/my/project"
"Generate a README.md for my-project in the uploads folder"
```

### For Uploaded Projects

If you've uploaded a project folder:

```
"I uploaded my project. Can you create a README?"
"Generate a README for the uploaded repository"
```

### Updating Existing READMEs

To improve an existing README:

```
"Update my README to follow best practices"
"Improve my existing README.md"
"Make my README more comprehensive"
```

## What Gets Generated

The skill creates a README.md with these sections (adjusted based on your project):

### Essential Sections (Always Included)
- **Title & Description** - Clear explanation of what your project does
- **Installation** - Step-by-step setup instructions
- **Usage** - Examples of how to use your project
- **License** - License information

### Common Sections (When Applicable)
- **Prerequisites** - Required software and versions
- **Configuration** - Environment variables and settings
- **Development** - Setup for contributors
- **Testing** - How to run tests
- **API Documentation** - Endpoint descriptions for APIs
- **Project Structure** - Directory layout explanation
- **Deployment** - How to deploy the project
- **Built With** - Technologies and frameworks used

## Examples

### Example 1: Node.js Express API

**User Request:**
```
"Create a README for my Express API"
```

**What Happens:**
1. Scans repository for package.json, routes, models
2. Identifies Express.js and dependencies
3. Finds API endpoints in route files
4. Discovers database configuration
5. Generates README with:
   - Project description
   - npm installation steps
   - Environment variable setup
   - API endpoint documentation
   - Development instructions
   - Testing commands

### Example 2: Python CLI Tool

**User Request:**
```
"Generate a README for my Python CLI tool"
```

**What Happens:**
1. Scans for requirements.txt, setup.py
2. Identifies CLI framework (argparse, click, etc.)
3. Discovers available commands
4. Generates README with:
   - Tool description
   - pip installation
   - CLI command examples
   - Usage scenarios
   - Configuration options

### Example 3: Full-Stack Application

**User Request:**
```
"I need a comprehensive README for my full-stack app"
```

**What Happens:**
1. Scans both frontend and backend directories
2. Identifies multiple technology stacks
3. Maps out architecture
4. Generates README with:
   - Application overview
   - Architecture diagram description
   - Separate setup for frontend/backend
   - How to run both services
   - Environment configuration
   - Development workflow

## Features

### Intelligent Analysis
- Automatically detects project type (library, API, CLI tool, web app, etc.)
- Identifies tech stack from dependency files
- Discovers frameworks and major libraries
- Finds configuration requirements
- Detects testing setup

### Best Practices
- Modern, professional writing style
- Actionable, copy-pasteable commands
- Concrete code examples
- Progressive information disclosure
- Clear, concise explanations
- Proper markdown formatting

### Comprehensive Coverage
- All standard README sections
- Platform-specific notes when needed
- Common troubleshooting tips
- Development and deployment guidance
- Testing and contribution instructions

## Workflow

When you request a README, the skill:

1. **Locates the Repository**
   - Asks for path if not obvious
   - Checks uploads folder
   - Scans current directory

2. **Analyzes Structure**
   - Maps directory layout
   - Identifies key files
   - Reads package/dependency files
   - Examines configuration files
   - Reviews source code structure

3. **Extracts Information**
   - Project name and version
   - Dependencies and requirements
   - Available commands/scripts
   - Configuration needs
   - API endpoints (if applicable)
   - Testing setup

4. **Generates Content**
   - Creates appropriate sections
   - Writes clear descriptions
   - Provides concrete examples
   - Formats with proper markdown
   - Includes all necessary details

5. **Creates README.md**
   - Writes file to repository root
   - Validates formatting
   - Confirms creation
   - Offers to make adjustments

## Customization

After generation, you can:

### Request Changes
```
"Can you add a contributing section?"
"Make the installation instructions more detailed"
"Add badges to the top"
"Include a screenshot section"
```

### Add Sections
```
"Add a troubleshooting section"
"Include deployment instructions for Heroku"
"Add API authentication documentation"
```

### Modify Content
```
"Make the description more concise"
"Expand the usage examples"
"Add more code samples"
```

## Tips for Best Results

### Provide Context
If your project has unique aspects:
```
"Create a README. This is a machine learning pipeline that processes images."
"Generate a README. It's a Discord bot with multiple commands."
```

### Specify Requirements
If you have specific needs:
```
"Create a README with detailed API documentation"
"Generate a README focused on getting started quickly"
"Make a README suitable for open source contributions"
```

### Mention Special Features
Highlight what makes your project unique:
```
"Create a README. The project includes Docker support and CI/CD pipelines."
"Generate a README. It has a plugin system and extension API."
```

## Output Location

The README.md file is created at:
- **Repository root** - Standard location: `[repo-path]/README.md`
- **Preserves existing files** - Creates backup if README already exists
- **Proper permissions** - Ensures file is readable and writable

## Related Skills

Consider using these complementary skills:
- **doc-coauthoring** - For detailed technical documentation
- **docx** - For Word document versions of documentation
- **frontend-design** - For creating documentation websites

## Troubleshooting

### "Can't find repository"
- Ensure you've specified the correct path
- Check that files are uploaded properly
- Verify directory permissions

### "Not enough information"
- The skill will ask clarifying questions
- Provide project type and main technologies
- Share what the project does

### "Generic content"
- Upload more source files
- Provide specific details about features
- Share existing documentation to improve

## Advanced Usage

### Multiple READMEs
Create READMEs for subdirectories:
```
"Create a README for the /backend folder"
"Generate separate READMEs for frontend and backend"
```

### Specific Formats
Request particular styles:
```
"Create a README in the style of major open source projects"
"Generate a minimal README focused on quick start"
"Make a comprehensive README for enterprise use"
```

### Additional Documentation
Request related files:
```
"Also create a CONTRIBUTING.md file"
"Add a CHANGELOG.md"
"Generate a CODE_OF_CONDUCT.md"
```

## Quality Standards

Every generated README includes:
- ✅ Clear, concise project description
- ✅ Complete installation instructions
- ✅ Working code examples
- ✅ Proper markdown formatting
- ✅ Accurate technical details
- ✅ Actionable next steps
- ✅ Professional writing style

## Support

If the generated README needs adjustments:
1. Ask for specific changes
2. Request additional sections
3. Clarify any unclear parts
4. Provide more context about your project

The skill will iterate with you to create the perfect README for your project.
