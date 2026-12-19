import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const checkout = process.argv[2];
const generatorPath = join(checkout, "build", "linux", "dependencies-generator.ts");
let generator = readFileSync(generatorPath, "utf8").replace(/\r\n/g, "\n");

function replaceUpstreamCode(original, replacement) {
  if (generator.includes(replacement)) return;
  if (!generator.includes(original)) {
    throw new Error(`Review the Linux packaging patch for ${generatorPath}: ${original}`);
  }
  generator = generator.replace(original, replacement);
}

// The upstream release pipeline adds the Rust CLI in a separate step. This
// desktop build has no Rust CLI, so derive dependencies from the shipped files.
replaceUpstreamCode(
  "\t// Add the tunnel binary.\n\tfiles.push(path.join(buildDir, 'bin', product.tunnelApplicationName));",
  "\t// Include the tunnel binary only in products that ship it.\n" +
    "\tif (product.tunnelApplicationName) {\n" +
    "\t\tfiles.push(path.join(buildDir, 'bin', product.tunnelApplicationName));\n" +
    "\t}",
);

// The Ubuntu 22.04 desktop build links native modules against a different
// toolchain than upstream. Keep the detected requirements in the Debian package
// and allow only the additional entries observed on the release runner.
replaceUpstreamCode(
  "\tif (JSON.stringify(sortedDependencies) !== JSON.stringify(referenceGeneratedDeps)) {",
  "\tconst isDesktopDeb = packageType === 'deb' && arch === 'amd64' && !product.tunnelApplicationName;\n" +
    "\tconst allowedDependencies = isDesktopDeb ? referenceGeneratedDeps.concat([\n" +
    "\t\t'libc6 (>= 2.14)',\n" +
    "\t\t'libc6 (>= 2.29)',\n" +
    "\t\t'libstdc++6 (>= 5)',\n" +
    "\t\t'libstdc++6 (>= 6)',\n" +
    "\t\t'libstdc++6 (>= 9)',\n" +
    "\t]) : referenceGeneratedDeps;\n" +
    "\tconst hasNewDependencies = sortedDependencies.some(dependency => !allowedDependencies.includes(dependency));\n" +
    "\tconst hasMissingDependencies = sortedDependencies.length < referenceGeneratedDeps.length;\n" +
    "\tif (hasNewDependencies || (!isDesktopDeb && hasMissingDependencies)) {",
);

const productPath = join(checkout, "product.json");
const product = JSON.parse(readFileSync(productPath, "utf8"));
delete product.tunnelApplicationName;

const gulpfilePath = join(checkout, "build", "gulpfile.vscode.linux.ts");
let gulpfile = readFileSync(gulpfilePath, "utf8").replace(/\r\n/g, "\n");
const templates = "\t\tconst templates = gulp.src('resources/linux/debian/templates.template', { base: '.' })\n" +
  "\t\t\t.pipe(replace('@@NAME@@', product.applicationName))\n" +
  "\t\t\t.pipe(rename('DEBIAN/templates'));\n\n";
const mergeWithTemplates = "merge(control, templates, postinst, postrm, prerm,";
const mergeWithoutTemplates = "merge(control, postinst, postrm, prerm,";
if (!gulpfile.includes(mergeWithoutTemplates)) {
  if (!gulpfile.includes(templates) || !gulpfile.includes(mergeWithTemplates)) {
    throw new Error(`Review the Debian template patch for ${gulpfilePath}`);
  }
  gulpfile = gulpfile.replace(templates, "").replace(mergeWithTemplates, mergeWithoutTemplates);
}

const templateDir = fileURLToPath(new URL("../build/linux/debian/", import.meta.url));
for (const name of ["control", "postinst", "postrm"]) {
  const file = `${name}.template`;
  copyFileSync(join(templateDir, file), join(checkout, "resources", "linux", "debian", file));
}

writeFileSync(generatorPath, generator);
writeFileSync(gulpfilePath, gulpfile);
writeFileSync(productPath, JSON.stringify(product, null, 2) + "\n");
console.log("Prepared Code-OSS Linux packaging for the desktop payload");
