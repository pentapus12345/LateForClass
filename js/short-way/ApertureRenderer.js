// Both cameras share the projection. The receiving scene is clipped in
// world space, preserving ordinary depth precision even at the threshold.
const APERTURE_DEPTH = 3;

class ApertureRenderer {
    constructor(renderer, spaces) {
        this.renderer = renderer;
        this.spaces = spaces;
        this.size = new THREE.Vector2();
        // The default r128 renderbuffer uses 16-bit depth. At the seam's
        // short near plane that loses the separation between distant trims.
        this.depthTextureSupported = renderer.capabilities.isWebGL2 ||
            renderer.extensions.has('WEBGL_depth_texture');
        this.layers = Array.from({ length: APERTURE_DEPTH }, () => ({
            camera: new THREE.PerspectiveCamera(),
            targets: []
        }));
        for (const space of spaces) {
            for (const mouth of space.apertureMouths ?? space.mouths) {
                const material = new THREE.ShaderMaterial({
                    clipping: true,
                    uniforms: {
                        view: { value: null }, viewport: { value: new THREE.Vector2() },
                        nearMask: { value: false },
                        inverseProjection: { value: new THREE.Matrix4() },
                        cameraWorld: { value: new THREE.Matrix4() },
                        eye: { value: new THREE.Vector3() },
                        normal: { value: mouth.normal }, right: { value: mouth.right },
                        opening: { value: new THREE.Vector2(mouth.width / 2, mouth.height) },
                        spring: { value: mouth.spring ?? mouth.height }
                    },
                    vertexShader: `
                        uniform bool nearMask;
                        #include <clipping_planes_pars_vertex>
                        void main() {
                            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                            #include <clipping_planes_vertex>
                            gl_Position = nearMask ? vec4(position.xy, -0.99999, 1.0)
                                : projectionMatrix * mvPosition;
                        }`,
                    fragmentShader: `
                        uniform sampler2D view;
                        uniform vec2 viewport;
                        uniform bool nearMask;
                        uniform mat4 inverseProjection;
                        uniform mat4 cameraWorld;
                        uniform vec3 eye;
                        uniform vec3 normal;
                        uniform vec3 right;
                        uniform vec2 opening;
                        uniform float spring;
                        #include <clipping_planes_pars_fragment>
                        void main() {
                            #include <clipping_planes_fragment>
                            vec2 uv = gl_FragCoord.xy / viewport;
                            if (nearMask) {
                                vec3 ray = mat3(cameraWorld) * (inverseProjection * vec4(uv * 2.0 - 1.0, 0.5, 1.0)).xyz;
                                float outward = dot(ray, normal);
                                if (outward <= 0.0) discard;
                                vec3 hit = eye + ray * max(0.0, -dot(eye, normal) / outward);
                                float side = dot(hit, right) / opening.x;
                                float head = spring + (opening.y - spring) * sqrt(max(0.0, 1.0 - side * side));
                                if (abs(side) > 1.0 || hit.y < 0.0 || hit.y > head) discard;
                            }
                            gl_FragColor = texture2D(view, uv);
                        }`
                });
                const geometry = mouth.spring === undefined ? new THREE.PlaneGeometry(mouth.width, mouth.height)
                    : this.archGeometry(mouth);
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.copy(mouth.origin).addScaledVector(mouth.up, mouth.height / 2);
                mesh.rotation.y = Math.atan2(-mouth.normal.x, -mouth.normal.z);
                mesh.frustumCulled = false;
                mouth.surface = mesh;
                // When the eye is on the plane, its physical quad has no projected
                // area. Ray-test the opening in screen space just at that seam.
                mouth.nearSurface = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
                mouth.nearSurface.frustumCulled = false;
                space.scene.add(mesh, mouth.nearSurface);
            }
        }
    }

    archGeometry({ width, height, spring }) {
        const profile = new THREE.Shape();
        const half = width / 2;
        profile.moveTo(-half, -height / 2);
        profile.lineTo(half, -height / 2);
        for (let i = 0; i <= 16; i++) {
            const side = 1 - i / 8;
            profile.lineTo(half * side, spring + (height - spring) * Math.sqrt(1 - side * side) - height / 2);
        }
        profile.closePath();
        return new THREE.ShapeGeometry(profile);
    }

    dispose() {
        for (const { targets } of this.layers) {
            targets.forEach(target => target.dispose());
        }
        for (const space of this.spaces) {
            for (const { surface, nearSurface } of space.apertureMouths ?? space.mouths) {
                space.scene.remove(surface, nearSurface);
                surface.geometry.dispose();
                nearSurface.geometry.dispose();
                surface.material.dispose();
            }
        }
    }

    resize() {
        this.renderer.getDrawingBufferSize(this.size);
        const scale = Math.min(1, 960 / this.size.x, 720 / this.size.y);
        this.targetWidth = Math.max(1, Math.round(this.size.x * scale));
        this.targetHeight = Math.max(1, Math.round(this.size.y * scale));
        for (const { targets } of this.layers) {
            for (const target of targets) {
                target.setSize(this.targetWidth, this.targetHeight);
            }
        }
    }

    viewTarget(layer, index) {
        if (!layer.targets[index]) {
            const depthTexture = this.depthTextureSupported
                ? new THREE.DepthTexture(this.targetWidth, this.targetHeight, THREE.UnsignedIntType) : null;
            layer.targets[index] = new THREE.WebGLRenderTarget(this.targetWidth, this.targetHeight, {
                minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthTexture
            });
        }
        return layer.targets[index];
    }

    render(space, camera, renderPass) {
        this.passes = 0;
        this.depthLimited = 0;
        this.resize();
        this.renderer.info.reset();
        const clippingPlanes = this.renderer.clippingPlanes;
        const renderTarget = this.renderer.getRenderTarget();
        try {
            this.draw(space, camera, camera.projectionMatrix, null, null, [-1, 1, -1, 1], 0, renderPass);
        } finally {
            this.renderer.clippingPlanes = clippingPlanes;
            this.renderer.setRenderTarget(renderTarget);
        }
    }

    draw(space, camera, projection, target, entrance, bounds, depth, renderPass) {
        camera.updateMatrixWorld(true);
        const views = new Map();
        const mouths = space.apertureMouths ?? space.mouths;
        for (const mouth of mouths) {
            if (mouth === entrance || mouth.distance(camera.position) > THRESHOLD_EPSILON ||
                mouth.ready?.() === false || mouth.visibleFrom?.(camera.position) === false) {
                continue;
            }
            const nearMask = depth === 0 && this.useNearMask(mouth, camera);
            const aperture = nearMask ? bounds : this.bounds(mouth, camera, bounds);
            if (!aperture) {
                continue;
            }
            if (depth >= APERTURE_DEPTH) {
                this.depthLimited++;
                continue;
            }
            const layer = this.layers[depth];
            const remote = layer.camera;
            remote.position.copy(mouth.mapPoint(camera.position));
            remote.rotation.copy(camera.rotation);
            remote.rotation.y += mouth.yaw;
            remote.projectionMatrix.copy(projection);
            remote.updateMatrixWorld(true);
            const view = this.viewTarget(layer, views.size);
            this.draw(mouth.destination.space, remote, projection, view, mouth.destination, aperture, depth + 1, renderPass);
            views.set(mouth, { target: view, nearMask });
        }

        for (const mouth of mouths) {
            const view = views.get(mouth);
            mouth.surface.visible = Boolean(view && !view.nearMask);
            mouth.nearSurface.visible = Boolean(view?.nearMask);
            if (view) {
                const { uniforms } = mouth.surface.material;
                uniforms.view.value = view.target.texture;
                uniforms.viewport.value.set(target?.width ?? this.size.x, target?.height ?? this.size.y);
                uniforms.nearMask.value = view.nearMask;
                if (view.nearMask) {
                    uniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
                    uniforms.cameraWorld.value.copy(camera.matrixWorld);
                    uniforms.eye.value.copy(camera.position).sub(mouth.origin);
                }
            }
        }
        this.renderer.clippingPlanes = entrance ? [
            new THREE.Plane().setFromNormalAndCoplanarPoint(entrance.normal.clone().negate(), entrance.origin)
        ] : [];
        this.renderer.setRenderTarget(target);
        if (renderPass) {
            renderPass(space, entrance, depth, () => this.renderer.render(space.scene, camera));
        } else {
            this.renderer.render(space.scene, camera);
        }
        this.passes++;
    }

    useNearMask(mouth, camera) {
        const offset = camera.position.clone().sub(mouth.origin);
        return Math.abs(mouth.distance(camera.position)) < .025 &&
            Math.abs(offset.dot(mouth.right)) < mouth.width / 2 &&
            offset.y > 0 && offset.y < mouth.height;
    }

    bounds(mouth, camera, parent) {
        const projected = mouth.corners().map(point => new THREE.Vector4(point.x, point.y, point.z, 1)
            .applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix));
        if (projected.every(point => point.w <= 0)) {
            return null;
        }
        // A doorway crossing the camera plane can cover the whole visible parent aperture.
        if (projected.some(point => point.w <= 0)) {
            return parent;
        }
        const xs = projected.map(point => point.x / point.w);
        const ys = projected.map(point => point.y / point.w);
        const [left, right, bottom, top] = parent;
        const bounds = [Math.max(left, Math.min(...xs)), Math.min(right, Math.max(...xs)),
            Math.max(bottom, Math.min(...ys)), Math.min(top, Math.max(...ys))];
        return bounds[0] < bounds[1] && bounds[2] < bounds[3] ? bounds : null;
    }
}
