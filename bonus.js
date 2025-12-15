/**
 * @param {number[]} nums
 * @return {number}
 */
var majorityElement = function(nums) {
    nums.sort();
    let count=1;
    let num=nums[0];
    for(let i=1;i<nums.length;i++){
     if(nums[i]==num)
     {
        count++;
     }else{
        count=1;
        num=nums[i]
     }
     if(count>Math.floor(nums.length/2))
     {
        break;
     }
    }
    return num;
};