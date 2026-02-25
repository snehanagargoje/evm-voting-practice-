const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Voting Contract", function () {
  let Voting, voting, admin, voter1, voter2;

  beforeEach(async function () {
    [admin, voter1, voter2] = await ethers.getSigners();

    Voting = await ethers.getContractFactory("Voting");
    voting = await Voting.deploy();
    await voting.deployed();
  });

  it("should allow admin to add candidates", async function () {
    await voting.connect(admin).addCandidate("Alice");
    await voting.connect(admin).addCandidate("Bob");

    const candidate1 = await voting.getCandidate(1);
    const candidate2 = await voting.getCandidate(2);

    expect(candidate1[0]).to.equal("Alice");
    expect(candidate2[0]).to.equal("Bob");
  });

  it("should not allow non-admin to add candidates", async function () {
    await expect(voting.connect(voter1).addCandidate("Charlie")).to.be.revertedWith(
      "Only admin can add candidates"
    );
  });

  it("should allow voting and prevent double voting", async function () {
    await voting.connect(admin).addCandidate("Alice");
    await voting.connect(admin).addCandidate("Bob");

    await voting.connect(voter1).vote(1);
    let candidate1 = await voting.getCandidate(1);
    expect(candidate1[1]).to.equal(1);

    // voter1 cannot vote again
    await expect(voting.connect(voter1).vote(2)).to.be.revertedWith("You have already voted");

    // voter2 can vote
    await voting.connect(voter2).vote(2);
    const candidate2 = await voting.getCandidate(2);
    expect(candidate2[1]).to.equal(1);
  });

  it("should revert voting for invalid candidate", async function () {
    await voting.connect(admin).addCandidate("Alice");
    await expect(voting.connect(voter1).vote(99)).to.be.revertedWith("Invalid candidate");
  });
});
