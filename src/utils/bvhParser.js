/**
 * BVH (Biovision Hierarchy) File Parser
 * Parses BVH motion capture files into a usable format for Three.js
 */

export class BVHParser {
  constructor() {
    this.reset();
  }

  reset() {
    this.lines = [];
    this.currentLine = 0;
    this.joints = [];
    this.channels = [];
    this.frames = 0;
    this.frameTime = 0;
    this.frameData = [];
  }

  parse(text) {
    this.reset();
    this.lines = text.split('\n').map(line => line.trim()).filter(line => line);

    // Parse hierarchy
    this.parseHierarchy();

    // Parse motion data
    this.parseMotion();

    return {
      joints: this.joints,
      channels: this.channels,
      frames: this.frames,
      frameTime: this.frameTime,
      frameData: this.frameData
    };
  }

  parseHierarchy() {
    // Skip "HIERARCHY" line
    while (this.currentLine < this.lines.length && !this.lines[this.currentLine].startsWith('HIERARCHY')) {
      this.currentLine++;
    }
    this.currentLine++;

    // Parse root joint
    if (this.lines[this.currentLine].startsWith('ROOT')) {
      this.parseJoint(null, 'ROOT');
    }
  }

  parseJoint(parent, type) {
    const nameLine = this.lines[this.currentLine];
    const name = nameLine.split(/\s+/)[1];

    const joint = {
      name: name,
      type: type, // ROOT, JOINT, or End Site
      parent: parent,
      children: [],
      offset: [0, 0, 0],
      channels: [],
      channelOffset: this.channels.length
    };

    if (parent !== null) {
      this.joints[parent].children.push(this.joints.length);
    }

    const jointIndex = this.joints.length;
    this.joints.push(joint);

    this.currentLine++; // Skip '{'
    this.currentLine++;

    // Parse OFFSET
    const offsetLine = this.lines[this.currentLine];
    if (offsetLine.startsWith('OFFSET')) {
      const parts = offsetLine.split(/\s+/);
      joint.offset = [
        parseFloat(parts[1]),
        parseFloat(parts[2]),
        parseFloat(parts[3])
      ];
      this.currentLine++;
    }

    // Parse CHANNELS
    if (this.lines[this.currentLine].startsWith('CHANNELS')) {
      const channelLine = this.lines[this.currentLine];
      const parts = channelLine.split(/\s+/);
      const numChannels = parseInt(parts[1]);

      for (let i = 0; i < numChannels; i++) {
        const channelName = parts[2 + i];
        joint.channels.push(channelName);
        this.channels.push({
          joint: jointIndex,
          name: channelName
        });
      }
      this.currentLine++;
    }

    // Parse children (JOINT or End Site)
    while (this.currentLine < this.lines.length) {
      const line = this.lines[this.currentLine];

      if (line.startsWith('JOINT')) {
        this.parseJoint(jointIndex, 'JOINT');
      } else if (line.startsWith('End Site')) {
        this.parseEndSite(jointIndex);
      } else if (line === '}') {
        this.currentLine++;
        break;
      } else {
        this.currentLine++;
      }
    }

    return jointIndex;
  }

  parseEndSite(parent) {
    const joint = {
      name: this.joints[parent].name + '_end',
      type: 'End Site',
      parent: parent,
      children: [],
      offset: [0, 0, 0],
      channels: [],
      channelOffset: this.channels.length
    };

    this.joints[parent].children.push(this.joints.length);
    this.joints.push(joint);

    this.currentLine++; // Skip 'End Site'
    this.currentLine++; // Skip '{'

    // Parse OFFSET
    const offsetLine = this.lines[this.currentLine];
    if (offsetLine.startsWith('OFFSET')) {
      const parts = offsetLine.split(/\s+/);
      joint.offset = [
        parseFloat(parts[1]),
        parseFloat(parts[2]),
        parseFloat(parts[3])
      ];
      this.currentLine++;
    }

    // Skip '}'
    this.currentLine++;
  }

  parseMotion() {
    // Find MOTION section
    while (this.currentLine < this.lines.length && !this.lines[this.currentLine].startsWith('MOTION')) {
      this.currentLine++;
    }
    this.currentLine++;

    // Parse Frames
    const framesLine = this.lines[this.currentLine];
    this.frames = parseInt(framesLine.split(':')[1]);
    this.currentLine++;

    // Parse Frame Time
    const frameTimeLine = this.lines[this.currentLine];
    this.frameTime = parseFloat(frameTimeLine.split(':')[1]);
    this.currentLine++;

    // Parse frame data
    for (let i = 0; i < this.frames && this.currentLine < this.lines.length; i++) {
      const line = this.lines[this.currentLine];
      const values = line.split(/\s+/).map(v => parseFloat(v));
      this.frameData.push(values);
      this.currentLine++;
    }
  }

  // Get frame data for a specific frame and joint
  getFrameData(frameIndex, jointIndex) {
    const joint = this.joints[jointIndex];
    const frameValues = this.frameData[frameIndex];
    const result = {
      position: [0, 0, 0],
      rotation: [0, 0, 0]
    };

    for (let i = 0; i < joint.channels.length; i++) {
      const channelName = joint.channels[i];
      const value = frameValues[joint.channelOffset + i];

      if (channelName === 'Xposition') result.position[0] = value;
      else if (channelName === 'Yposition') result.position[1] = value;
      else if (channelName === 'Zposition') result.position[2] = value;
      else if (channelName === 'Xrotation') result.rotation[0] = value;
      else if (channelName === 'Yrotation') result.rotation[1] = value;
      else if (channelName === 'Zrotation') result.rotation[2] = value;
    }

    return result;
  }

  // Interpolate between frames
  interpolateFrame(frameIndex) {
    const frame = Math.floor(frameIndex);
    const nextFrame = Math.min(frame + 1, this.frames - 1);
    const t = frameIndex - frame;

    const result = [];
    for (let i = 0; i < this.channels.length; i++) {
      const val1 = this.frameData[frame][i];
      const val2 = this.frameData[nextFrame][i];
      result.push(val1 * (1 - t) + val2 * t);
    }

    return result;
  }
}

export default BVHParser;
